import { create } from 'zustand';
import api from '../api/axios';
import toast from 'react-hot-toast';

// Clear legacy persistent tokens from localStorage so starting/opening project ALWAYS requires authentication
try {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
} catch (e) {
  // Ignore error if localStorage fails
}

const useAuthStore = create((set) => ({
  user: JSON.parse(sessionStorage.getItem('user')) || null,
  token: sessionStorage.getItem('token') || null,
  isAuthenticated: !!sessionStorage.getItem('token'),
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/auth/login', { email, password });
      const { user, token } = response.data.data;
      
      sessionStorage.setItem('token', token);
      sessionStorage.setItem('user', JSON.stringify(user));
      
      set({ user, token, isAuthenticated: true, isLoading: false });
      toast.success('Logged in successfully!');
      return true;
    } catch (error) {
      const message = error.response?.data?.message || error.customMessage || 'Login failed. Please check your credentials.';
      set({ error: message, isLoading: false });
      toast.error(message);
      return false;
    }
  },

  logout: () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch (e) {}
    set({ user: null, token: null, isAuthenticated: false });
    toast.success('Logged out');
    window.location.href = '/login';
  },

  updateProfileState: (updatedUser) => {
    set((state) => {
      const newUser = { ...state.user, ...updatedUser };
      sessionStorage.setItem('user', JSON.stringify(newUser));
      return { user: newUser };
    });
  }
}));

export default useAuthStore;
