import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const api = axios.create({
  baseURL: 'https://carwo-diiriye.onrender.com/api',
  timeout: 60000, // 60 seconds for Render spin up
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

// Auto-retry interceptor for Render cold starts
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

    console.log(`Retrying request attempt ${config._retryCount} due to server spin up...`);
    await new Promise((resolve) => setTimeout(resolve, 3000));
    return api(config);
  }
);

export default api;
