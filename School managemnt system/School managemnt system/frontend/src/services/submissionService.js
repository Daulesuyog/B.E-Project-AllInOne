import api from './api.js';

export const getSubmissions = async (filters = {}) => {
  const response = await api.get('/submissions', { params: filters });
  return response.data;
};

export const submitAssignment = async (data) => {
  const response = await api.post('/submissions/assignment', data);
  return response.data;
};

export const submitQuiz = async (data) => {
  const response = await api.post('/submissions/quiz', data);
  return response.data;
};

export const gradeSubmission = async (id, marks) => {
  const response = await api.put(`/submissions/${id}/grade`, { marks });
  return response.data;
};
