import axios from 'axios';

// Use relative URL to work with Next.js API rewrites
const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', credentials),
  
  signup: (userData: { fullName: string; email: string; password: string }) =>
    api.post('/auth/signup', userData),
  
  getCurrentUser: () => api.get('/auth/me'),
  
  getAllUsers: () => api.get('/auth/users'),
  
  setup: () => api.post('/auth/setup'),
};

// Agents API
export const agentsAPI = {
  getAll: () => api.get('/agents'),
  
  create: (agentData: { name: string; email: string; mobile: string; password: string }) =>
    api.post('/agents', agentData),
  
  update: (id: string, agentData: { name: string; email: string; mobile: string; isActive?: boolean }) =>
    api.put(`/agents/${id}`, agentData),
  
  delete: (id: string) => api.delete(`/agents/${id}`),
  
  getById: (id: string) => api.get(`/agents/${id}`),
};

// Lists API
export const listsAPI = {
  getAll: () => api.get('/lists'),
  
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/lists/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  getByAgent: (agentId: string) => api.get(`/lists/agent/${agentId}`),
  
  getByFile: (fileName: string) => api.get(`/lists/file/${fileName}`),
};

export default api;
