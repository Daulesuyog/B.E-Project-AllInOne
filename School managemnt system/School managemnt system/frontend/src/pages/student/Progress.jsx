import { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getAttendance } from '../../services/attendanceService.js';
import { getEngagement } from '../../services/engagementService.js';
import { getSubmissions } from '../../services/submissionService.js';
import Layout from '../../components/Layout/Layout.jsx';
import './Progress.css';

const Progress = () => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [engagementData, setEngagementData] = useState([]);
  const [marksData, setMarksData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [attendance, engagement, submissions] = await Promise.all([
          getAttendance(),
          getEngagement(),
          getSubmissions()
        ]);

        // Process attendance data
        const attendanceByMonth = {};
        attendance.forEach(record => {
          const month = new Date(record.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
          if (!attendanceByMonth[month]) {
            attendanceByMonth[month] = { present: 0, total: 0 };
          }
          attendanceByMonth[month].total++;
          if (record.status === 'present') {
            attendanceByMonth[month].present++;
          }
        });
        const attendanceChartData = Object.entries(attendanceByMonth).map(([month, data]) => ({
          month,
          rate: data.total > 0 ? ((data.present / data.total) * 100).toFixed(1) : 0
        }));

        // Process engagement data
        const engagementChartData = engagement
          .sort((a, b) => new Date(a.date) - new Date(b.date))
          .map(record => ({
            date: new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            score: record.score
          }));

        // Process marks data
        const gradedSubmissions = submissions.filter(s => s.marks !== null && s.marks !== undefined);
        const marksChartData = gradedSubmissions.map(submission => ({
          name: (submission.assignmentId?.title || submission.quizId?.title || 'Submission').substring(0, 20),
          marks: submission.marks,
          maxMarks: submission.assignmentId?.maxMarks || submission.quizId?.maxMarks || 100
        }));

        setAttendanceData(attendanceChartData);
        setEngagementData(engagementChartData);
        setMarksData(marksChartData);
      } catch (error) {
        console.error('Error fetching progress data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Layout><div>Loading...</div></Layout>;

  return (
    <Layout>
      <div className="page-container">
        <h1>Progress Visualization</h1>
        
        <div className="chart-section">
          <h2>Attendance Over Time</h2>
          {attendanceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={attendanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="rate" fill="#2563eb" name="Attendance Rate (%)" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">No attendance data available</div>
          )}
        </div>

        <div className="chart-section">
          <h2>Engagement Trend</h2>
          {engagementData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={engagementData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2} name="Engagement Score" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">No engagement data available</div>
          )}
        </div>

        <div className="chart-section">
          <h2>Marks Distribution</h2>
          {marksData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={marksData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="marks" fill="#f59e0b" name="Marks Obtained" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">No graded submissions available</div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Progress;
