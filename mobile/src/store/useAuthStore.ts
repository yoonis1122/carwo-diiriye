import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/axios';

export interface UserRole {
  id: number;
  name: string;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  roleId: number;
  role?: UserRole | string;
  status: boolean;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  loadSavedAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  loadSavedAuth: async () => {
    try {
      const savedToken = await AsyncStorage.getItem('carwo_token');
      const savedUser = await AsyncStorage.getItem('carwo_user');
      if (savedToken && savedUser) {
        set({
          token: savedToken,
          user: JSON.parse(savedUser),
          isAuthenticated: true,
        });
      }
    } catch (e) {
      console.error('Failed to load saved auth state', e);
    }
  },

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user } = response.data.data;

      await AsyncStorage.setItem('carwo_token', token);
      await AsyncStorage.setItem('carwo_user', JSON.stringify(user));

      set({
        token,
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
      return true;
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message ||
        err.customMessage ||
        'Waa la awoodi waayay in nidaamka la soo galo. Fadlan hubi email-ka iyo password-ka.';
      set({ error: errorMsg, isLoading: false });
      return false;
    }
  },

  logout: async () => {
    try {
      await AsyncStorage.removeItem('carwo_token');
      await AsyncStorage.removeItem('carwo_user');
    } catch (e) {
      console.error('Error clearing AsyncStorage on logout', e);
    }
    set({
      token: null,
      user: null,
      isAuthenticated: false,
      error: null,
    });
  },
}));
