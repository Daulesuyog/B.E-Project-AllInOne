import { useEffect, useState } from 'react';
import { getSubmissions, gradeSubmission } from '../../services/submissionService.js';
import Layout from '../../components/Layout/Layout.jsx';
import './Submissions.css';

const Submissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [marks, setMarks] = useState('');
  const [showGradeModal, setShowGradeModal] = useState(false);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const data = await getSubmissions();
      setSubmissions(data);
    } catch (error) {
      console.error('Error fetching submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGrade = async () => {
    if (!selectedSubmission || !marks) return;
    try {
      await gradeSubmission(selectedSubmission._id, parseFloat(marks));
      setShowGradeModal(false);
      setMarks('');
      setSelectedSubmission(null);
      fetchSubmissions();
      alert('Submission graded successfully!');
    } catch (error) {
      console.error('Error grading submission:', error);
      alert('Failed to grade submission');
    }
  };

  const openGradeModal = (submission) => {
    setSelectedSubmission(submission);
    setMarks(submission.marks?.toString() || '');
    setShowGradeModal(true);
  };

  if (loading) return <Layout><div>Loading...</div></Layout>;

  return (
    <Layout>
      <div className="page-container">
        <h1>Submissions</h1>
        <div className="submissions-table-container">
          <table className="submissions-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Type</th>
                <th>Title</th>
                <th>Submitted</th>
                <th>Marks</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {submissions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="no-data">No submissions found</td>
                </tr>
              ) : (
                submissions.map(submission => (
                  <tr key={submission._id}>
                    <td>{submission.studentId?.name}</td>
                    <td>
                      <span className="type-badge">{submission.type}</span>
                    </td>
                    <td>{submission.assignmentId?.title || submission.quizId?.title}</td>
                    <td>{new Date(submission.submittedAt).toLocaleDateString()}</td>
                    <td>
                      {submission.marks !== null && submission.marks !== undefined ? (
                        <span className="marks-badge">
                          {submission.marks}/{submission.assignmentId?.maxMarks || submission.quizId?.maxMarks}
                        </span>
                      ) : (
                        <span className="not-graded">Not graded</span>
                      )}
                    </td>
                    <td>
                      <button className="btn-grade" onClick={() => openGradeModal(submission)}>
                        {submission.marks !== null ? 'Update Grade' : 'Grade'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {showGradeModal && selectedSubmission && (
          <div className="modal-overlay" onClick={() => setShowGradeModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>Grade Submission</h2>
              <div className="submission-details">
                <p><strong>Student:</strong> {selectedSubmission.studentId?.name}</p>
                <p><strong>Type:</strong> {selectedSubmission.type}</p>
                <p><strong>Title:</strong> {selectedSubmission.assignmentId?.title || selectedSubmission.quizId?.title}</p>
                <p><strong>Max Marks:</strong> {selectedSubmission.assignmentId?.maxMarks || selectedSubmission.quizId?.maxMarks}</p>
                {selectedSubmission.answers && (
                  <div className="submission-answers">
                    <strong>Answers:</strong>
                    <pre>{typeof selectedSubmission.answers === 'string' 
                      ? selectedSubmission.answers 
                      : JSON.stringify(selectedSubmission.answers, null, 2)}</pre>
                  </div>
                )}
              </div>
              <div className="form-group">
                <label>Marks</label>
                <input
                  type="number"
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
                  min="0"
                  max={selectedSubmission.assignmentId?.maxMarks || selectedSubmission.quizId?.maxMarks}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowGradeModal(false)}>
                  Cancel
                </button>
                <button type="button" className="btn-submit" onClick={handleGrade}>
                  Save Grade
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Submissions;
