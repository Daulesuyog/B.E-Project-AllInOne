import { useEffect, useState } from 'react';
import { getAttendance } from '../../services/attendanceService.js';
import Layout from '../../components/Layout/Layout.jsx';
import './Attendance.css';

const Attendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const data = await getAttendance();
        setAttendance(data);
      } catch (error) {
        console.error('Error fetching attendance:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAttendance();
  }, []);

  if (loading) return <Layout><div>Loading...</div></Layout>;

  const presentCount = attendance.filter(a => a.status === 'present').length;
  const totalCount = attendance.length;
  const attendanceRate = totalCount > 0 ? ((presentCount / totalCount) * 100).toFixed(1) : 0;

  return (
    <Layout>
      <div className="page-container">
        <h1>Attendance</h1>
        <div className="attendance-summary">
          <div className="summary-card">
            <h3>Attendance Rate</h3>
            <p className="summary-value">{attendanceRate}%</p>
          </div>
          <div className="summary-card">
            <h3>Total Days</h3>
            <p className="summary-value">{totalCount}</p>
          </div>
          <div className="summary-card">
            <h3>Present Days</h3>
            <p className="summary-value">{presentCount}</p>
          </div>
        </div>
        <div className="attendance-table-container">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {attendance.length === 0 ? (
                <tr>
                  <td colSpan="2" className="no-data">No attendance records found</td>
                </tr>
              ) : (
                attendance.map((record) => (
                  <tr key={record._id}>
                    <td>{new Date(record.date).toLocaleDateString()}</td>
                    <td>
                      <span className={`status-badge ${record.status}`}>
                        {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};

export default Attendance;
