import api from './api.js';

export const getEngagement = async (filters = {}) => {
  const response = await api.get('/engagement', { params: filters });
  return response.data;
};

export const markEngagement = async (data) => {
  const response = await api.post('/engagement', data);
  return response.data;
};
