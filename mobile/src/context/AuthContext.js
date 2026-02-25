import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/client';

const AuthContext = createContext(null);

const TOKEN_KEY = 'loo_access';
const REFRESH_KEY = 'loo_refresh';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    _loadStoredSession();
  }, []);

  async function _loadStoredSession() {
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (token) {
        const response = await apiClient.get('/user/me/');
        setUser(response.data);
      }
    } catch (err) {
      await AsyncStorage.multiRemove([TOKEN_KEY, REFRESH_KEY]);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  async function login(email, password) {
    const response = await apiClient.post('/auth/login/', { email, password });
    const { access, refresh } = response.data;

    await AsyncStorage.setItem(TOKEN_KEY, access);
    if (refresh) await AsyncStorage.setItem(REFRESH_KEY, refresh);

    // Fetch full user profile after storing token
    const profileResponse = await apiClient.get('/user/me/');
    setUser(profileResponse.data);
    return profileResponse.data;
  }

  async function register(data) {
    const response = await apiClient.post('/auth/register/', data);
    return response.data;
  }

  async function logout() {
    await AsyncStorage.multiRemove([TOKEN_KEY, REFRESH_KEY]);
    setUser(null);
  }

  function isAuthenticated() {
    return user !== null;
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;
