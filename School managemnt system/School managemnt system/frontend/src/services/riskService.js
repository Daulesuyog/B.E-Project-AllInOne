import api from './api.js';

export const getRiskPrediction = async (studentId) => {
  const response = await api.get(`/risk/${studentId}`);
  return response.data;
};
