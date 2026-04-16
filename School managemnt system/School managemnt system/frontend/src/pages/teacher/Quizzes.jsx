import { useEffect, useState } from 'react';
import { getQuizzes, createQuiz, updateQuiz, deleteQuiz } from '../../services/quizService.js';
import { getSubmissions } from '../../services/submissionService.js';
import Layout from '../../components/Layout/Layout.jsx';
import './Quizzes.css';

const Quizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    classGrade: '',
    maxMarks: '',
    questions: [{ question: '', options: ['', ''], correctAnswer: '' }]
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [quizzesData, submissionsData] = await Promise.all([
        getQuizzes(),
        getSubmissions({ type: 'quiz' })
      ]);
      setQuizzes(quizzesData);
      setSubmissions(submissionsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddQuestion = () => {
    setFormData({
      ...formData,
      questions: [...formData.questions, { question: '', options: ['', ''], correctAnswer: '' }]
    });
  };

  const handleRemoveQuestion = (index) => {
    setFormData({
      ...formData,
      questions: formData.questions.filter((_, i) => i !== index)
    });
  };

  const handleQuestionChange = (index, field, value) => {
    const newQuestions = [...formData.questions];
    newQuestions[index] = { ...newQuestions[index], [field]: value };
    setFormData({ ...formData, questions: newQuestions });
  };

  const handleOptionChange = (qIndex, oIndex, value) => {
    const newQuestions = [...formData.questions];
    newQuestions[qIndex].options[oIndex] = value;
    setFormData({ ...formData, questions: newQuestions });
  };

  const handleAddOption = (qIndex) => {
    const newQuestions = [...formData.questions];
    newQuestions[qIndex].options.push('');
    setFormData({ ...formData, questions: newQuestions });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingQuiz) {
        await updateQuiz(editingQuiz._id, formData);
      } else {
        await createQuiz(formData);
      }
      setShowModal(false);
      setFormData({
        title: '',
        description: '',
        dueDate: '',
        classGrade: '',
        maxMarks: '',
        questions: [{ question: '', options: ['', ''], correctAnswer: '' }]
      });
      setEditingQuiz(null);
      fetchData();
    } catch (error) {
      console.error('Error saving quiz:', error);
      alert('Failed to save quiz');
    }
  };

  const handleEdit = (quiz) => {
    setEditingQuiz(quiz);
    setFormData({
      title: quiz.title,
      description: quiz.description || '',
      dueDate: new Date(quiz.dueDate).toISOString().split('T')[0],
      classGrade: quiz.classGrade || '',
      maxMarks: quiz.maxMarks.toString(),
      questions: quiz.questions
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this quiz?')) return;
    try {
      await deleteQuiz(id);
      fetchData();
    } catch (error) {
      console.error('Error deleting quiz:', error);
      alert('Failed to delete quiz');
    }
  };

  const getSubmissionCount = (quizId) => {
    return submissions.filter(s => s.quizId?._id === quizId).length;
  };

  if (loading) return <Layout><div>Loading...</div></Layout>;

  return (
    <Layout>
      <div className="page-container">
        <div className="page-header">
          <h1>Quizzes</h1>
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            Create Quiz
          </button>
        </div>
        <div className="quizzes-grid">
          {quizzes.length === 0 ? (
            <div className="no-data">No quizzes found</div>
          ) : (
            quizzes.map(quiz => (
              <div key={quiz._id} className="quiz-card">
                <div className="quiz-header">
                  <h3>{quiz.title}</h3>
                  <div className="quiz-actions">
                    <button className="btn-edit" onClick={() => handleEdit(quiz)}>
                      Edit
                    </button>
                    <button className="btn-delete" onClick={() => handleDelete(quiz._id)}>
                      Delete
                    </button>
                  </div>
                </div>
                <p className="quiz-description">{quiz.description}</p>
                <div className="quiz-details">
                  <span>Due: {new Date(quiz.dueDate).toLocaleDateString()}</span>
                  <span>Questions: {quiz.questions.length}</span>
                  <span>Max Marks: {quiz.maxMarks}</span>
                  <span>Submissions: {getSubmissionCount(quiz._id)}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content quiz-modal" onClick={(e) => e.stopPropagation()}>
              <h2>{editingQuiz ? 'Edit Quiz' : 'Create Quiz'}</h2>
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
                    rows={3}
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
                <div className="questions-section">
                  <div className="questions-header">
                    <label>Questions</label>
                    <button type="button" className="btn-add-question" onClick={handleAddQuestion}>
                      Add Question
                    </button>
                  </div>
                  {formData.questions.map((q, qIndex) => (
                    <div key={qIndex} className="question-item">
                      <div className="question-header">
                        <strong>Question {qIndex + 1}</strong>
                        {formData.questions.length > 1 && (
                          <button
                            type="button"
                            className="btn-remove"
                            onClick={() => handleRemoveQuestion(qIndex)}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="Question text"
                        value={q.question}
                        onChange={(e) => handleQuestionChange(qIndex, 'question', e.target.value)}
                        required
                        className="question-input"
                      />
                      <div className="options-section">
                        <label>Options:</label>
                        {q.options.map((option, oIndex) => (
                          <input
                            key={oIndex}
                            type="text"
                            placeholder={`Option ${oIndex + 1}`}
                            value={option}
                            onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                            required
                            className="option-input"
                          />
                        ))}
                        <button
                          type="button"
                          className="btn-add-option"
                          onClick={() => handleAddOption(qIndex)}
                        >
                          Add Option
                        </button>
                      </div>
                      <select
                        value={q.correctAnswer}
                        onChange={(e) => handleQuestionChange(qIndex, 'correctAnswer', e.target.value)}
                        required
                        className="correct-answer-select"
                      >
                        <option value="">Select correct answer</option>
                        {q.options.map((option, oIndex) => (
                          <option key={oIndex} value={option}>
                            {option || `Option ${oIndex + 1}`}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-submit">
                    {editingQuiz ? 'Update' : 'Create'}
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

export default Quizzes;
