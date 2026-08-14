import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_ENDPOINTS = [
  'https://carwo-diiriye.onrender.com/api',
  'https://carwo-diiriye.vercel.app/api',
];

const api = axios.create({
  baseURL: API_ENDPOINTS[0],
  timeout: 30000,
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
    const config = error.config;
    if (!config || config._retryCount >= 3) {
      if (!error.response) {
        error.customMessage = 'Unable to connect to server. Please check your internet connection or try again in a few seconds.';
      }
      return Promise.reject(error);
    }

    config._retryCount = config._retryCount || 0;
    config._retryCount += 1;

    if (config._retryCount > 1) {
      config.baseURL = API_ENDPOINTS[1];
    }

    console.log(`Retrying request attempt ${config._retryCount}...`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    return api(config);
  }
);

export default api;
