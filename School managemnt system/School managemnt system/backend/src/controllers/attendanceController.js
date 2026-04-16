import Attendance from '../models/Attendance.js';

export const markAttendance = async (req, res) => {
  try {
    const { studentId, date, status } = req.body;

    if (!studentId || !date || !status) {
      return res.status(400).json({ message: 'StudentId, date, and status are required' });
    }

    if (!['present', 'absent'].includes(status)) {
      return res.status(400).json({ message: 'Status must be present or absent' });
    }

    const attendance = await Attendance.findOneAndUpdate(
      { studentId, date: new Date(date) },
      {
        studentId,
        date: new Date(date),
        status,
        markedBy: req.user._id
      },
      { upsert: true, new: true }
    ).populate('studentId', 'name userId');

    res.json(attendance);
  } catch (error) {
    console.error('Mark attendance error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Attendance already marked for this date' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAttendance = async (req, res) => {
  try {
    let query = {};

    // Students can only see their own attendance
    if (req.user.role === 'student') {
      query.studentId = req.user._id;
    }
    // Teachers can see all students' attendance
    // Admins can see all attendance

    // Optional filters
    if (req.query.studentId) {
      query.studentId = req.query.studentId;
    }
    if (req.query.startDate && req.query.endDate) {
      query.date = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate)
      };
    }

    const attendance = await Attendance.find(query)
      .populate('studentId', 'name userId')
      .populate('markedBy', 'name')
      .sort({ date: -1 });

    res.json(attendance);
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
