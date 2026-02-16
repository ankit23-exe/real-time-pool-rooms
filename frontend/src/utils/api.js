import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add response interceptor for error handling
api.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

/**
 * Create a new poll
 * @param {Object} pollData - Poll data { question, options, expiresAt }
 * @returns {Promise} - Response with poll details
 */
export const createPoll = async (pollData) => {
  const response = await api.post('/polls', pollData);
  return response.data;
};

/**
 * Get poll by ID
 * @param {string} pollId - Poll ID
 * @returns {Promise} - Poll data
 */
export const getPoll = async (pollId) => {
  const response = await api.get(`/polls/${pollId}`);
  return response.data;
};

/**
 * Vote on a poll
 * @param {string} pollId - Poll ID
 * @param {string} optionId - Option ID
 * @param {string} deviceId - Device ID
 * @returns {Promise} - Vote result
 */
export const vote = async (pollId, optionId, deviceId) => {
  const response = await api.post(`/polls/${pollId}/vote`, {
    optionId,
    deviceId,
  });
  return response.data;
};

/**
 * Close a poll (admin)
 * @param {string} pollId - Poll ID
 * @param {string} adminToken - Admin token
 * @returns {Promise} - Close result
 */
export const closePoll = async (pollId, adminToken) => {
  const response = await api.post(`/polls/${pollId}/close`, {
    adminToken,
  });
  return response.data;
};

/**
 * Verify admin token
 * @param {string} pollId - Poll ID
 * @param {string} adminToken - Admin token
 * @returns {Promise} - Verification result
 */
export const verifyAdmin = async (pollId, adminToken) => {
  const response = await api.post(`/polls/${pollId}/verify-admin`, {
    adminToken,
  });
  return response.data;
};

/**
 * Get SSE stream URL for a poll
 * @param {string} pollId - Poll ID
 * @returns {string} - SSE stream URL
 */
export const getStreamUrl = (pollId) => {
  return `${API_BASE_URL}/polls/${pollId}/stream`;
};

export default api;
