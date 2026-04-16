import { useEffect, useState } from 'react';
import axios from 'axios';
import { getUsers } from '../../services/userService.js';
import { getAttendance } from '../../services/attendanceService.js';
import { getSubmissions } from '../../services/submissionService.js';
import Layout from '../../components/Layout/Layout.jsx';
import './RiskPrediction.css';

const RiskPrediction = () => {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [studentMetrics, setStudentMetrics] = useState(null);
  const [predictionResponse, setPredictionResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchingMetrics, setFetchingMetrics] = useState(false);
  
  // Input fields for teacher
  const [timeSpentOnStudy, setTimeSpentOnStudy] = useState('');
  const [extracurricular, setExtracurricular] = useState(false);
  const [stressLevel, setStressLevel] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (selectedStudent) {
      fetchStudentMetrics();
    } else {
      setStudentMetrics(null);
      setPredictionResponse(null);
      setTimeSpentOnStudy('');
      setExtracurricular(false);
      setStressLevel('');
    }
  }, [selectedStudent]);

  const fetchStudents = async () => {
    try {
      const data = await getUsers('student');
      setStudents(data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchStudentMetrics = async () => {
    if (!selectedStudent) return;
    
    setFetchingMetrics(true);
    try {
      const [attendance, submissions] = await Promise.all([
        getAttendance({ studentId: selectedStudent }),
        getSubmissions({ studentId: selectedStudent })
      ]);

      const selectedStudentData = students.find(s => s._id === selectedStudent);
      if (!selectedStudentData) {
        throw new Error('Student data not found');
      }
      
      // Calculate attendance_percentage
      const presentCount = attendance.filter(a => a.status === 'present').length;
      const totalAttendance = attendance.length;
      const attendance_percentage = totalAttendance > 0 
        ? (presentCount / totalAttendance) * 100 
        : 0;

      // Calculate assignments_rate (average score percentage on assignments)
      const assignmentSubmissions = submissions.filter(s => s.assignmentId && s.marks !== null && s.marks !== undefined);
      let assignments_rate = 0;
      if (assignmentSubmissions.length > 0) {
        const totalMarks = assignmentSubmissions.reduce((sum, s) => {
          const maxMarks = s.assignmentId?.maxMarks || 100;
          const percentage = (s.marks / maxMarks) * 100;
          return sum + percentage;
        }, 0);
        assignments_rate = totalMarks / assignmentSubmissions.length;
      }

      // Calculate quizzes_score (average score percentage on quizzes)
      const quizSubmissions = submissions.filter(s => s.quizId && s.marks !== null && s.marks !== undefined);
      let quizzes_score = 0;
      if (quizSubmissions.length > 0) {
        const totalMarks = quizSubmissions.reduce((sum, s) => {
          const maxMarks = s.quizId?.maxMarks || 100;
          const percentage = (s.marks / maxMarks) * 100;
          return sum + percentage;
        }, 0);
        quizzes_score = totalMarks / quizSubmissions.length;
      }

      // Calculate previous_grades (overall average percentage)
      const gradedSubmissions = submissions.filter(s => s.marks !== null && s.marks !== undefined);
      let previous_grades = 0;
      if (gradedSubmissions.length > 0) {
        const totalMarks = gradedSubmissions.reduce((sum, s) => {
          const maxMarks = s.assignmentId?.maxMarks || s.quizId?.maxMarks || 100;
          const percentage = (s.marks / maxMarks) * 100;
          return sum + percentage;
        }, 0);
        previous_grades = totalMarks / gradedSubmissions.length;
      }

      setStudentMetrics({
        student: selectedStudentData,
        attendance_percentage,
        assignments_rate,
        quizzes_score,
        previous_grades
      });
    } catch (error) {
      console.error('Error fetching student metrics:', error);
      alert('Failed to fetch student metrics');
    } finally {
      setFetchingMetrics(false);
    }
  };

  const handlePredict = async () => {
    if (!selectedStudent || !studentMetrics) return;
    
    // Validate input fields
    if (!timeSpentOnStudy || !stressLevel) {
      alert('Please fill in all fields: Time Spent on Study and Stress Level');
      return;
    }

    const timeSpent = parseFloat(timeSpentOnStudy);
    const stressLevelValue = parseFloat(stressLevel);

    if (isNaN(timeSpent) || isNaN(stressLevelValue)) {
      alert('Please enter valid numbers for Time Spent on Study and Stress Level');
      return;
    }

    setLoading(true);
    setPredictionResponse(null);

    try {
      const requestData = {
        attendance_percentage: studentMetrics.attendance_percentage,
        assignments_rate: studentMetrics.assignments_rate,
        quizzes_score: studentMetrics.quizzes_score,
        previous_grades: studentMetrics.previous_grades,
        time_spent_on_study: timeSpent,
        extracurricular: extracurricular ? 1 : 0,
        stress_level: stressLevelValue
      };

      const response = await axios.post('http://localhost:8000/predict/dropout', requestData, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });

      setPredictionResponse(response.data);
    } catch (error) {
      console.error('Error calling Flask API:', error);
      alert('Failed to get risk prediction. Please make sure the Flask backend is running on localhost:8000');
      setPredictionResponse({
        error: true,
        message: error.response?.data?.message || error.message || 'Failed to connect to prediction service'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="page-container">
        <h1>Risk Prediction</h1>
        <div className="risk-selector">
          <select
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
            className="student-select"
          >
            <option value="">Select a student</option>
            {students.map(student => (
              <option key={student._id} value={student._id}>
                {student.name} ({student.userId})
              </option>
            ))}
          </select>
        </div>

        {fetchingMetrics && (
          <div className="loading-message">Loading student metrics...</div>
        )}

        {studentMetrics && !fetchingMetrics && (
          <div className="risk-results">
            <div className="student-info">
              <h2>{studentMetrics.student?.name}</h2>
              <p>Student ID: {studentMetrics.student?.userId}</p>
            </div>

            <div className="metrics-section">
              <h3>Student Metrics</h3>
              <div className="metrics-grid">
                <div className="metric-card">
                  <h4>Attendance Percentage</h4>
                  <p className="metric-value">{studentMetrics.attendance_percentage.toFixed(1)}%</p>
                </div>
                <div className="metric-card">
                  <h4>Assignments Rate</h4>
                  <p className="metric-value">{studentMetrics.assignments_rate.toFixed(1)}%</p>
                </div>
                <div className="metric-card">
                  <h4>Quizzes Score</h4>
                  <p className="metric-value">{studentMetrics.quizzes_score.toFixed(1)}%</p>
                </div>
                <div className="metric-card">
                  <h4>Previous Grades</h4>
                  <p className="metric-value">{studentMetrics.previous_grades.toFixed(1)}%</p>
                </div>
              </div>
            </div>

            <div className="input-section">
              <h3>Additional Information</h3>
              <div className="input-grid">
                <div className="input-group">
                  <label htmlFor="timeSpent">Time Spent on Study (hours)</label>
                  <input
                    id="timeSpent"
                    type="number"
                    step="0.1"
                    value={timeSpentOnStudy}
                    onChange={(e) => setTimeSpentOnStudy(e.target.value)}
                    placeholder="Enter hours"
                    className="input-field"
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="extracurricular" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      id="extracurricular"
                      type="checkbox"
                      checked={extracurricular}
                      onChange={(e) => setExtracurricular(e.target.checked)}
                      style={{ width: 'auto', cursor: 'pointer' }}
                    />
                    <span>Extracurricular Activity</span>
                  </label>
                </div>
                <div className="input-group">
                  <label htmlFor="stressLevel">Stress Level</label>
                  <input
                    id="stressLevel"
                    type="number"
                    step="0.1"
                    value={stressLevel}
                    onChange={(e) => setStressLevel(e.target.value)}
                    placeholder="Enter stress level"
                    className="input-field"
                  />
                </div>
              </div>
              <button
                className="btn-predict"
                onClick={handlePredict}
                disabled={loading || !timeSpentOnStudy || !stressLevel}
                style={{ marginTop: '1rem' }}
              >
                {loading ? 'Predicting...' : 'Predict Dropout Risk'}
              </button>
            </div>

            {predictionResponse && (
              <div className="prediction-section">
                <h3>Risk Prediction Result</h3>
                {predictionResponse.error ? (
                  <div className="prediction-error">
                    <p>{predictionResponse.message}</p>
                  </div>
                ) : (
                  <div className="prediction-data">
                    <div className="prediction-result">
                      <div className="result-item">
                        <h4>Status</h4>
                        <p className="result-value">{predictionResponse.status !== undefined ? predictionResponse.status : 'N/A'}</p>
                      </div>
                      <div className="result-item">
                        <h4>Confidence</h4>
                        <p className="result-value">
                          {predictionResponse.confidence !== undefined 
                            ? `${(predictionResponse.confidence * 100).toFixed(2)}%` 
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default RiskPrediction;
