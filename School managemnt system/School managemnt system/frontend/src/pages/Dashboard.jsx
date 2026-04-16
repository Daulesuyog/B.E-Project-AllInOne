import { useEffect, useState } from 'react';
import { getCurrentUser } from '../services/authService.js';
import { getAttendance } from '../services/attendanceService.js';
import { getEngagement } from '../services/engagementService.js';
import { getSubmissions } from '../services/submissionService.js';
import Layout from '../components/Layout/Layout.jsx';
import './Dashboard.css';

const Dashboard = () => {
  const user = getCurrentUser();
  const [stats, setStats] = useState({});

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (user?.role === 'student') {
          const attendance = await getAttendance();
          const engagement = await getEngagement();
          const submissions = await getSubmissions();

          const presentDays = attendance.filter(a => a.status === 'present').length;
          const totalDays = attendance.length;
          const avgEngagement = engagement.length > 0
            ? engagement.reduce((sum, e) => sum + e.score, 0) / engagement.length
            : 0;
          const gradedSubmissions = submissions.filter(s => s.marks !== null);
          const avgMarks = gradedSubmissions.length > 0
            ? gradedSubmissions.reduce((sum, s) => sum + (s.marks || 0), 0) / gradedSubmissions.length
            : 0;

          setStats({
            attendanceRate: totalDays > 0 ? (presentDays / totalDays * 100).toFixed(1) : 0,
            avgEngagement: avgEngagement.toFixed(1),
            avgMarks: avgMarks.toFixed(1),
            totalSubmissions: submissions.length
          });
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
  }, [user]);

  if (user?.role === 'student') {
    return (
      <Layout>
        <div className="dashboard">
          <h1>Welcome, {user.name}</h1>
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Attendance Rate</h3>
              <p className="stat-value">{stats.attendanceRate || 0}%</p>
            </div>
            <div className="stat-card">
              <h3>Avg Engagement</h3>
              <p className="stat-value">{stats.avgEngagement || 0}/100</p>
            </div>
            <div className="stat-card">
              <h3>Avg Marks</h3>
              <p className="stat-value">{stats.avgMarks || 0}</p>
            </div>
            <div className="stat-card">
              <h3>Total Submissions</h3>
              <p className="stat-value">{stats.totalSubmissions || 0}</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (user?.role === 'teacher') {
    return (
      <Layout>
        <div className="dashboard">
          <h1>Teacher Dashboard</h1>
          <p>Welcome, {user.name}. Use the sidebar to navigate to different sections.</p>
        </div>
      </Layout>
    );
  }

  if (user?.role === 'admin') {
    return (
      <Layout>
        <div className="dashboard">
          <h1>Admin Dashboard</h1>
          <p>Welcome, {user.name}. Use the sidebar to manage users.</p>
        </div>
      </Layout>
    );
  }

  return null;
};

export default Dashboard;
