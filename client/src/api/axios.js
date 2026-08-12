import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://carwo-diiriye.onrender.com/api',
  timeout: 60000, // 60 seconds timeout to handle Render free instance spin up
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add the auth token header to requests
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('token') || localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token expiration or unauthorized errors & sanitize messages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Check network errors / server unreachable
    if (!error.response) {
      error.customMessage = 'Unable to connect to the server. Please check your network connection.';
    } else {
      let msg = error.response.data?.message;
      if (
        msg &&
        (msg.includes('Invalid `prisma.') ||
         msg.includes('invocation in') ||
         msg.includes('FATAL:') ||
         msg.includes('ENOTFOUND'))
      ) {
        error.response.data.message = 'Database connection error. Please verify the database server status.';
      }
    }

    // Only redirect to /login on 401 if it's NOT a login request itself
    const isLoginEndpoint = error.config?.url?.includes('/auth/login');
    if (error.response && error.response.status === 401 && !isLoginEndpoint) {
      // Clear token and redirect to login if unauthorized
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      try {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } catch (e) {}
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

