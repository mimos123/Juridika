import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: 'http://localhost:4000', // Backend server URL
  timeout: 10000,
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
      // Token expired or invalid - clear storage and redirect
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Only redirect if we're not already on login page
      if (window.location.pathname !== '/login' && window.location.pathname !== '/signup') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Authentication API calls
export const authAPI = {
  // User login
  loginUser: (credentials) => api.post('/api/auth/login', credentials),

  // Client signup
  signupClient: (userData) => api.post('/api/auth/signup/client', userData),

  // Avocat signup
  signupAvocat: (userData) => {
    // Check if userData is FormData (for file uploads)
    if (userData instanceof FormData) {
      // For FormData, let browser set the Content-Type header automatically
      // Do NOT manually set Content-Type for FormData as it needs boundary info
      return api.post('/api/auth/signup/avocat', userData, {
        headers: {
          'Content-Type': undefined, // Let browser set this automatically
        },
      });
    } else {
      // For regular JSON data
      return api.post('/api/auth/signup/avocat', userData);
    }
  },

  // Get user profile
  getUserProfile: () => api.get('/api/auth/profile'),

  // Update user profile
  updateProfile: (profileData) => {
    // Check if profileData is FormData (for file uploads)
    if (profileData instanceof FormData) {
      return api.put('/api/auth/profile', profileData, {
        headers: {
          'Content-Type': undefined, // Let browser set this automatically for FormData
        },
      });
    } else {
      // For regular JSON data
      return api.put('/api/auth/profile', profileData);
    }
  },

  // Change password
  changePassword: (passwordData) => api.put('/api/auth/change-password', passwordData),

  // Logout (client-side only for now)
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return Promise.resolve();
  }
};

// Admin API calls
export const adminAPI = {
  // Get pending lawyers
  getPendingLawyers: () => api.get('/api/admin/pending-lawyers'),

  // Verify lawyer
  verifyLawyer: (lawyerId, action) => api.post(`/api/admin/verify-lawyer/${lawyerId}`, { action }),

  // Get unverified avocats (legacy)
  getUnverifiedAvocats: () => api.get('/api/admin/avocats/unverified'),

  // Verify avocat (legacy)
  verifyAvocat: (avocatId) => api.patch(`/api/admin/avocats/${avocatId}/verify`),

  // Delete avocat (legacy)
  deleteAvocat: (avocatId) => api.delete(`/api/admin/avocats/${avocatId}`),
};

export default api;