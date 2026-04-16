import axios from 'axios';
import Attendance from '../models/Attendance.js';
import Engagement from '../models/Engagement.js';
import Submission from '../models/Submission.js';
import User from '../models/User.js';

export const getRiskPrediction = async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Only teachers and admins can access risk prediction
    if (req.user.role === 'student') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Gather student data for risk prediction
    const attendanceRecords = await Attendance.find({ studentId }).sort({ date: -1 }).limit(30);
    const engagementRecords = await Engagement.find({ studentId }).sort({ date: -1 }).limit(30);
    const submissions = await Submission.find({ studentId, marks: { $ne: null } });

    // Calculate metrics
    const attendanceRate = attendanceRecords.length > 0 
      ? attendanceRecords.filter(a => a.status === 'present').length / attendanceRecords.length 
      : 0;
    
    const avgEngagement = engagementRecords.length > 0
      ? engagementRecords.reduce((sum, e) => sum + e.score, 0) / engagementRecords.length
      : 0;

    const avgMarks = submissions.length > 0
      ? submissions.reduce((sum, s) => sum + (s.marks || 0), 0) / submissions.length
      : 0;

    // Prepare data to send to Flask API
    const dataToSend = {
      studentId: studentId,
      attendanceRate: attendanceRate * 100,
      avgEngagement: avgEngagement,
      avgMarks: avgMarks,
      totalSubmissions: submissions.length,
      recentAttendance: attendanceRecords.slice(0, 30).map(a => ({
        date: a.date,
        status: a.status
      })),
      recentEngagement: engagementRecords.slice(0, 30).map(e => ({
        date: e.date,
        score: e.score
      }))
    };

    try {
      // Call external Flask API
      const response = await axios.post(process.env.FLASK_API_URL, dataToSend, {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      res.json({
        student: {
          id: student._id,
          name: student.name,
          userId: student.userId
        },
        metrics: {
          attendanceRate: attendanceRate * 100,
          avgEngagement: avgEngagement,
          avgMarks: avgMarks
        },
        riskPrediction: response.data
      });
    } catch (apiError) {
      // If Flask API is not available, return metrics only
      console.error('Flask API error:', apiError.message);
      res.json({
        student: {
          id: student._id,
          name: student.name,
          userId: student.userId
        },
        metrics: {
          attendanceRate: attendanceRate * 100,
          avgEngagement: avgEngagement,
          avgMarks: avgMarks
        },
        riskPrediction: {
          error: 'Risk prediction API unavailable',
          message: 'Showing metrics only'
        }
      });
    }
  } catch (error) {
    console.error('Get risk prediction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
