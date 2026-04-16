import api from './api.js';

export const getAttendance = async (filters = {}) => {
  const response = await api.get('/attendance', { params: filters });
  return response.data;
};

export const markAttendance = async (data) => {
  const response = await api.post('/attendance', data);
  return response.data;
};
