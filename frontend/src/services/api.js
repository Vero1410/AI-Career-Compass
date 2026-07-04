/**
 * API Service
 * Centralized API communication
 */

import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// Interceptor to add auth token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 unauthorized
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      // Could redirect to login here
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (email, password, fullName) =>
    apiClient.post('/auth/register', { email, password, fullName }),
  login: (email, password) =>
    apiClient.post('/auth/login', { email, password }),
};

// User API
export const userAPI = {
  getProfile: () => apiClient.get('/user/profile'),
  updateProfile: (data) => apiClient.put('/user/profile', data),
  addSkill: (skillName, proficiencyLevel) =>
    apiClient.post('/user/skills', { skillName, proficiencyLevel }),
  updateSkills: (skills) => apiClient.put('/user/skills', { skills }),
  updateInterests: (interests) => apiClient.put('/user/interests', { interests }),
};

// Career API
export const careerAPI = {
  getRecommendations: () => apiClient.post('/career/recommend'),
  getSkillGap: (careerName) =>
    apiClient.post('/career/skill-gap', { careerName }),
  getRoadmap: (careerName, skillGaps = []) =>
    apiClient.post('/career/roadmap', { careerName, skillGaps }),
  getCareerFields: () => apiClient.get('/career/fields'),
  getRequiredSkills: (careerField) =>
    apiClient.post('/career/required-skills', { careerField }),
};

// Admin API
export const adminAPI = {
  getAllUsers: () => apiClient.get('/admin/users'),
  getAllProfiles: () => apiClient.get('/admin/profiles'),
  getUserProfile: (userId) => apiClient.get(`/admin/profiles/${userId}`),
  deleteUser: (userId) => apiClient.delete(`/admin/users/${userId}`),
  getStats: () => apiClient.get('/admin/stats'),
};

export default apiClient;
