import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// IMPORTANT: Replace the IP below with your machine's local IP address for Expo Go testing.
// Example: if your machine is 192.168.1.50, use http://192.168.1.50:8000/api
// Find your local IP with: ipconfig (Windows) — look for "Dirección IPv4"
// DO NOT use 'localhost' — Expo Go runs on device and needs the LAN IP.
const BASE_URL = 'http://172.16.120.21:8000/api';

const TOKEN_KEY = 'loo_access';
const REFRESH_KEY = 'loo_refresh';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor: attach Bearer token from AsyncStorage
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (_) {
      // Ignore storage errors; request proceeds unauthenticated
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401 with token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      try {
        const refreshToken = await AsyncStorage.getItem(REFRESH_KEY);
        if (!refreshToken) return Promise.reject(error);

        const refreshResponse = await axios.post(`${BASE_URL}/auth/token/refresh/`, {
          refresh: refreshToken,
        });

        const newAccess = refreshResponse.data.access;
        await AsyncStorage.setItem(TOKEN_KEY, newAccess);

        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed – clear tokens so AuthContext picks up logged-out state
        await AsyncStorage.multiRemove([TOKEN_KEY, REFRESH_KEY]);
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
