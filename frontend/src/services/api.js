import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const login = (username, password) =>
  api.post('/auth/login', new URLSearchParams({ username, password }), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });

export const register = (data) => api.post('/auth/register', data);

// Users
export const getCurrentUser = () => api.get('/users/me');

// Tests
export const getTests = (status = null) =>
  api.get('/tests/', { params: status ? { status } : {} });

export const getTest = (id) => api.get(`/tests/${id}`);

export const createTest = (data) => api.post('/tests/', data);

export const updateTest = (id, data) => api.put(`/tests/${id}`, data);

export const approveTest = (id) => api.post(`/tests/${id}/approve`);

export const rejectTest = (id) => api.post(`/tests/${id}/reject`);

export const archiveTest = (id) => api.post(`/tests/${id}/archive`);

export const deleteTest = (id) => api.delete(`/tests/${id}`);

export const executeTest = (id) => api.post(`/tests/${id}/execute`);

export const getTestExecutions = (id, limit = 50) =>
  api.get(`/tests/${id}/executions`, { params: { limit } });

// Dashboard
export const getDashboardKPIs = () => api.get('/dashboard/kpis');

export const getRecentExecutions = (limit = 20) =>
  api.get('/dashboard/recent-executions', { params: { limit } });

// Validation
export const validateSQL = (sql_query) =>
  api.post('/validate/sql', { sql_query });

// Admin - Databases
export const getDatabases = () => api.get('/admin/databases');
export const getDatabase = (id) => api.get(`/admin/databases/${id}`);
export const createDatabase = (data) => api.post('/admin/databases', data);
export const updateDatabase = (id, data) => api.put(`/admin/databases/${id}`, data);
export const deleteDatabase = (id) => api.delete(`/admin/databases/${id}`);
export const testDatabaseConnection = (id) => api.post(`/admin/databases/${id}/test`);

// Admin - Categories
export const getCategories = () => api.get('/admin/categories');
export const createCategory = (data) => api.post('/admin/categories', data);
export const updateCategory = (id, data) => api.put(`/admin/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/admin/categories/${id}`);

export default api;
