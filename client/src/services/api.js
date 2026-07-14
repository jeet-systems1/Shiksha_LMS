import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth services
export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
};

// User services
export const userService = {
  getGuardians: () => api.get('/users/guardians'),
  getChildren: () => api.get('/users/children'),
  updateProfile: (data) => api.put('/users/profile', data),
  deactivateChild: (childId) => api.put(`/users/children/${childId}/deactivate`),
  activateChild: (childId) => api.put(`/users/children/${childId}/activate`),
};

// Lesson services
export const lessonService = {
  create: (data) => api.post('/lessons', data),
  getAll: (params) => api.get('/lessons', { params }),
  getById: (id) => api.get(`/lessons/${id}`),
  update: (id, data) => api.put(`/lessons/${id}`, data),
  delete: (id) => api.delete(`/lessons/${id}`),
  assign: (id, childIds) => api.post(`/lessons/${id}/assign`, { childIds }),
};

// Question services
export const questionService = {
  create: (data) => api.post('/questions', data),
  getByLesson: (lessonId) => api.get(`/questions/lesson/${lessonId}`),
  update: (id, data) => api.put(`/questions/${id}`, data),
  delete: (id) => api.delete(`/questions/${id}`),
  submitAnswer: (data) => api.post('/questions/submit', data),
};

// Progress services
export const progressService = {
  getByLesson: (lessonId, childId) => api.get(`/progress/lesson/${lessonId}`, {
    params: childId ? { childId } : {}
  }),
  getByUser: (userId) => api.get(`/progress/user/${userId || ''}`),
  updateLesson: (lessonId, data) => api.post(`/progress/lesson/${lessonId}`, data),
  getDashboard: (userId) => api.get(`/progress/dashboard/${userId || ''}`),
};

// Activity services
export const activityService = {
  log: (data) => api.post('/activities', data),
  getByUser: (userId, params) => api.get(`/activities/user/${userId || ''}`, { params }),
  getAnalytics: (userId, params) => api.get(`/activities/analytics/${userId || ''}`, { params }),
};

export default api;