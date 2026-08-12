import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const api = axios.create({
  baseURL: 'https://carwo-diiriye.onrender.com/api',
  timeout: 60000, // 60 seconds to handle Render free instance spin up
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('carwo_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.error('Failed to load token from AsyncStorage', e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!error.response) {
      error.customMessage = 'Unable to connect to server. Please check your internet connection.';
    }
    return Promise.reject(error);
  }
);

export default api;
