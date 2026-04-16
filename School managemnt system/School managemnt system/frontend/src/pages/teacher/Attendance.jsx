import { useEffect, useState } from 'react';
import { getUsers } from '../../services/userService.js';
import { getAttendance, markAttendance } from '../../services/attendanceService.js';
import Layout from '../../components/Layout/Layout.jsx';
import './Attendance.css';

const Attendance = () => {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const fetchData = async () => {
    try {
      const [studentsData, attendanceData] = await Promise.all([
        getUsers('student'),
        getAttendance({ startDate: selectedDate, endDate: selectedDate })
      ]);
      setStudents(studentsData);
      setAttendance(attendanceData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAttendance = async (studentId, status) => {
    try {
      await markAttendance({
        studentId,
        date: selectedDate,
        status
      });
      fetchData();
    } catch (error) {
      console.error('Error marking attendance:', error);
      alert('Failed to mark attendance');
    }
  };

  const getAttendanceStatus = (studentId) => {
    const record = attendance.find(a => a.studentId?._id === studentId);
    return record?.status || null;
  };

  if (loading) return <Layout><div>Loading...</div></Layout>;

  return (
    <Layout>
      <div className="page-container">
        <div className="page-header">
          <h1>Attendance</h1>
          <div className="date-selector">
            <label>Date:</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
        </div>
        <div className="attendance-table-container">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan="4" className="no-data">No students found</td>
                </tr>
              ) : (
                students.map(student => {
                  const status = getAttendanceStatus(student._id);
                  return (
                    <tr key={student._id}>
                      <td>{student.userId}</td>
                      <td>{student.name}</td>
                      <td>
                        {status && (
                          <span className={`status-badge ${status}`}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className={`btn-status ${status === 'present' ? 'active' : ''}`}
                            onClick={() => handleMarkAttendance(student._id, 'present')}
                          >
                            Present
                          </button>
                          <button
                            className={`btn-status ${status === 'absent' ? 'active' : ''}`}
                            onClick={() => handleMarkAttendance(student._id, 'absent')}
                          >
                            Absent
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};

export default Attendance;
