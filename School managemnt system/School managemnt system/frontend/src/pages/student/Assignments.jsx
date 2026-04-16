import { useEffect, useState } from 'react';
import { getAssignments } from '../../services/assignmentService.js';
import { getSubmissions, submitAssignment } from '../../services/submissionService.js';
import Layout from '../../components/Layout/Layout.jsx';
import './Assignments.css';

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissionText, setSubmissionText] = useState('');
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assignmentsData, submissionsData] = await Promise.all([
          getAssignments(),
          getSubmissions({ type: 'assignment' })
        ]);
        setAssignments(assignmentsData);
        setSubmissions(submissionsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async () => {
    if (!selectedAssignment || !submissionText.trim()) return;

    try {
      await submitAssignment({
        assignmentId: selectedAssignment._id,
        answers: submissionText
      });
      setShowSubmitModal(false);
      setSubmissionText('');
      const submissionsData = await getSubmissions({ type: 'assignment' });
      setSubmissions(submissionsData);
      alert('Assignment submitted successfully!');
    } catch (error) {
      console.error('Error submitting assignment:', error);
      alert('Failed to submit assignment');
    }
  };

  const getSubmissionForAssignment = (assignmentId) => {
    return submissions.find(s => s.assignmentId?._id === assignmentId);
  };

  if (loading) return <Layout><div>Loading...</div></Layout>;

  return (
    <Layout>
      <div className="page-container">
        <h1>Assignments</h1>
        <div className="assignments-list">
          {assignments.length === 0 ? (
            <div className="no-data">No assignments available</div>
          ) : (
            assignments.map((assignment) => {
              const submission = getSubmissionForAssignment(assignment._id);
              const isSubmitted = !!submission;
              const isGraded = submission?.marks !== null && submission?.marks !== undefined;
              const isOverdue = new Date(assignment.dueDate) < new Date();

              return (
                <div key={assignment._id} className="assignment-card">
                  <div className="assignment-header">
                    <h3>{assignment.title}</h3>
                    <div className="assignment-status">
                      {isGraded && (
                        <span className="status-badge graded">
                          Graded: {submission.marks}/{assignment.maxMarks}
                        </span>
                      )}
                      {isSubmitted && !isGraded && (
                        <span className="status-badge submitted">Submitted</span>
                      )}
                      {!isSubmitted && isOverdue && (
                        <span className="status-badge overdue">Overdue</span>
                      )}
                      {!isSubmitted && !isOverdue && (
                        <span className="status-badge pending">Pending</span>
                      )}
                    </div>
                  </div>
                  <p className="assignment-description">{assignment.description}</p>
                  <div className="assignment-details">
                    <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                    <span>Max Marks: {assignment.maxMarks}</span>
                  </div>
                  {!isSubmitted && (
                    <button
                      className="submit-btn"
                      onClick={() => {
                        setSelectedAssignment(assignment);
                        setShowSubmitModal(true);
                      }}
                    >
                      Submit Assignment
                    </button>
                  )}
                  {isGraded && (
                    <div className="graded-info">
                      <strong>Your Marks: {submission.marks}/{assignment.maxMarks}</strong>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {showSubmitModal && (
          <div className="modal-overlay" onClick={() => setShowSubmitModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>Submit Assignment: {selectedAssignment?.title}</h2>
              <textarea
                value={submissionText}
                onChange={(e) => setSubmissionText(e.target.value)}
                placeholder="Enter your submission here..."
                rows={10}
                className="submission-textarea"
              />
              <div className="modal-actions">
                <button className="btn-cancel" onClick={() => setShowSubmitModal(false)}>
                  Cancel
                </button>
                <button className="btn-submit" onClick={handleSubmit}>
                  Submit
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Assignments;
