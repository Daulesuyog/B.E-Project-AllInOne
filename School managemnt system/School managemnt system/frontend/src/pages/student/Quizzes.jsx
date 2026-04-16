import { useEffect, useState } from 'react';
import { getQuizzes } from '../../services/quizService.js';
import { getSubmissions, submitQuiz } from '../../services/submissionService.js';
import Layout from '../../components/Layout/Layout.jsx';
import './Quizzes.css';

const Quizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showResultsModal, setShowResultsModal] = useState(false);
  const [resultQuiz, setResultQuiz] = useState(null);

  useEffect(() => {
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
    fetchData();
  }, []);

  const handleStartQuiz = (quiz) => {
    setSelectedQuiz(quiz);
    setAnswers({});
    setShowQuizModal(true);
  };

  const handleSubmitQuiz = async () => {
    if (!selectedQuiz) return;

    try {
      await submitQuiz({
        quizId: selectedQuiz._id,
        answers
      });
      setShowQuizModal(false);
      setAnswers({});
      const submissionsData = await getSubmissions({ type: 'quiz' });
      setSubmissions(submissionsData);
      const submission = submissionsData.find(s => s.quizId?._id === selectedQuiz._id);
      setResultQuiz({ ...selectedQuiz, submission });
      setShowResultsModal(true);
    } catch (error) {
      console.error('Error submitting quiz:', error);
      alert('Failed to submit quiz');
    }
  };

  const getSubmissionForQuiz = (quizId) => {
    return submissions.find(s => s.quizId?._id === quizId);
  };

  const calculateScore = (quiz, submission) => {
    if (!submission || !submission.answers) return 0;
    let correct = 0;
    quiz.questions.forEach((q, index) => {
      if (submission.answers[index] === q.correctAnswer) {
        correct++;
      }
    });
    return correct;
  };

  if (loading) return <Layout><div>Loading...</div></Layout>;

  return (
    <Layout>
      <div className="page-container">
        <h1>Quizzes</h1>
        <div className="quizzes-list">
          {quizzes.length === 0 ? (
            <div className="no-data">No quizzes available</div>
          ) : (
            quizzes.map((quiz) => {
              const submission = getSubmissionForQuiz(quiz._id);
              const isSubmitted = !!submission;
              const isGraded = submission?.marks !== null && submission?.marks !== undefined;
              const isOverdue = new Date(quiz.dueDate) < new Date();

              return (
                <div key={quiz._id} className="quiz-card">
                  <div className="quiz-header">
                    <h3>{quiz.title}</h3>
                    <div className="quiz-status">
                      {isGraded && (
                        <span className="status-badge graded">
                          Score: {submission.marks}/{quiz.maxMarks}
                        </span>
                      )}
                      {isSubmitted && !isGraded && (
                        <span className="status-badge submitted">Submitted</span>
                      )}
                      {!isSubmitted && isOverdue && (
                        <span className="status-badge overdue">Overdue</span>
                      )}
                      {!isSubmitted && !isOverdue && (
                        <span className="status-badge pending">Available</span>
                      )}
                    </div>
                  </div>
                  <p className="quiz-description">{quiz.description}</p>
                  <div className="quiz-details">
                    <span>Due: {new Date(quiz.dueDate).toLocaleDateString()}</span>
                    <span>Questions: {quiz.questions.length}</span>
                    <span>Max Marks: {quiz.maxMarks}</span>
                  </div>
                  {!isSubmitted ? (
                    <button
                      className="start-quiz-btn"
                      onClick={() => handleStartQuiz(quiz)}
                    >
                      Start Quiz
                    </button>
                  ) : (
                    <button
                      className="view-results-btn"
                      onClick={() => {
                        setResultQuiz({ ...quiz, submission });
                        setShowResultsModal(true);
                      }}
                    >
                      View Results
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>

        {showQuizModal && selectedQuiz && (
          <div className="modal-overlay" onClick={() => setShowQuizModal(false)}>
            <div className="modal-content quiz-modal" onClick={(e) => e.stopPropagation()}>
              <h2>{selectedQuiz.title}</h2>
              <div className="quiz-questions">
                {selectedQuiz.questions.map((q, qIndex) => (
                  <div key={qIndex} className="question-item">
                    <h4>Question {qIndex + 1}: {q.question}</h4>
                    <div className="options-list">
                      {q.options.map((option, oIndex) => (
                        <label key={oIndex} className="option-label">
                          <input
                            type="radio"
                            name={`question-${qIndex}`}
                            value={option}
                            checked={answers[qIndex] === option}
                            onChange={() => setAnswers({ ...answers, [qIndex]: option })}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="modal-actions">
                <button className="btn-cancel" onClick={() => setShowQuizModal(false)}>
                  Cancel
                </button>
                <button
                  className="btn-submit"
                  onClick={handleSubmitQuiz}
                  disabled={Object.keys(answers).length < selectedQuiz.questions.length}
                >
                  Submit Quiz
                </button>
              </div>
            </div>
          </div>
        )}

        {showResultsModal && resultQuiz && (
          <div className="modal-overlay" onClick={() => setShowResultsModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>Quiz Results: {resultQuiz.title}</h2>
              {resultQuiz.submission?.marks !== null && resultQuiz.submission?.marks !== undefined ? (
                <div className="results-summary">
                  <p className="final-score">
                    Your Score: {resultQuiz.submission.marks}/{resultQuiz.maxMarks}
                  </p>
                </div>
              ) : (
                <div className="results-summary">
                  <p>Your quiz has been submitted. Results will be available after grading.</p>
                </div>
              )}
              <div className="quiz-answers">
                {resultQuiz.questions.map((q, qIndex) => {
                  const userAnswer = resultQuiz.submission?.answers?.[qIndex];
                  const isCorrect = userAnswer === q.correctAnswer;
                  return (
                    <div key={qIndex} className={`answer-item ${isCorrect ? 'correct' : 'incorrect'}`}>
                      <h4>Question {qIndex + 1}: {q.question}</h4>
                      <p><strong>Your Answer:</strong> {userAnswer || 'Not answered'}</p>
                      <p><strong>Correct Answer:</strong> {q.correctAnswer}</p>
                    </div>
                  );
                })}
              </div>
              <div className="modal-actions">
                <button className="btn-submit" onClick={() => setShowResultsModal(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Quizzes;
