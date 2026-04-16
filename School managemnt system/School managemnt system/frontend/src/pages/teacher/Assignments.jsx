import { useEffect, useState } from 'react';
import { getAssignments, createAssignment, updateAssignment, deleteAssignment } from '../../services/assignmentService.js';
import { getSubmissions } from '../../services/submissionService.js';
import Layout from '../../components/Layout/Layout.jsx';
import './Assignments.css';

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    classGrade: '',
    maxMarks: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAssignment) {
        await updateAssignment(editingAssignment._id, formData);
      } else {
        await createAssignment(formData);
      }
      setShowModal(false);
      setFormData({ title: '', description: '', dueDate: '', classGrade: '', maxMarks: '' });
      setEditingAssignment(null);
      fetchData();
    } catch (error) {
      console.error('Error saving assignment:', error);
      alert('Failed to save assignment');
    }
  };

  const handleEdit = (assignment) => {
    setEditingAssignment(assignment);
    setFormData({
      title: assignment.title,
      description: assignment.description || '',
      dueDate: new Date(assignment.dueDate).toISOString().split('T')[0],
      classGrade: assignment.classGrade || '',
      maxMarks: assignment.maxMarks.toString()
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this assignment?')) return;
    try {
      await deleteAssignment(id);
      fetchData();
    } catch (error) {
      console.error('Error deleting assignment:', error);
      alert('Failed to delete assignment');
    }
  };

  const getSubmissionCount = (assignmentId) => {
    return submissions.filter(s => s.assignmentId?._id === assignmentId).length;
  };

  if (loading) return <Layout><div>Loading...</div></Layout>;

  return (
    <Layout>
      <div className="page-container">
        <div className="page-header">
          <h1>Assignments</h1>
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            Create Assignment
          </button>
        </div>
        <div className="assignments-grid">
          {assignments.length === 0 ? (
            <div className="no-data">No assignments found</div>
          ) : (
            assignments.map(assignment => (
              <div key={assignment._id} className="assignment-card">
                <div className="assignment-header">
                  <h3>{assignment.title}</h3>
                  <div className="assignment-actions">
                    <button className="btn-edit" onClick={() => handleEdit(assignment)}>
                      Edit
                    </button>
                    <button className="btn-delete" onClick={() => handleDelete(assignment._id)}>
                      Delete
                    </button>
                  </div>
                </div>
                <p className="assignment-description">{assignment.description}</p>
                <div className="assignment-details">
                  <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                  <span>Max Marks: {assignment.maxMarks}</span>
                  <span>Submissions: {getSubmissionCount(assignment._id)}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>{editingAssignment ? 'Edit Assignment' : 'Create Assignment'}</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                  />
                </div>
                <div className="form-group">
                  <label>Due Date</label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Class/Grade</label>
                  <input
                    type="text"
                    value={formData.classGrade}
                    onChange={(e) => setFormData({ ...formData, classGrade: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Max Marks</label>
                  <input
                    type="number"
                    value={formData.maxMarks}
                    onChange={(e) => setFormData({ ...formData, maxMarks: e.target.value })}
                    required
                    min="0"
                  />
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-submit">
                    {editingAssignment ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Assignments;
