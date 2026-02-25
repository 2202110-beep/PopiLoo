import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

function decodeJWT(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

function isTokenExpired(token) {
  const payload = decodeJWT(token);
  if (!payload || !payload.exp) return true;
  return Date.now() >= payload.exp * 1000;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('loo_access');
    localStorage.removeItem('loo_refresh');
    setUser(null);
    setToken(null);
  }, []);

  const loadUserFromToken = useCallback((accessToken) => {
    const payload = decodeJWT(accessToken);
    if (payload) {
      setUser({
        id: payload.user_id,
        email: payload.email,
        role: payload.role,
        name: payload.name || payload.email,
      });
      setToken(accessToken);
    }
  }, []);

  const refreshToken = useCallback(async () => {
    const refresh = localStorage.getItem('loo_refresh');
    if (!refresh) {
      logout();
      return null;
    }
    try {
      const response = await axios.post('/api/auth/refresh/', { refresh });
      const { access } = response.data;
      localStorage.setItem('loo_access', access);
      loadUserFromToken(access);
      return access;
    } catch {
      logout();
      return null;
    }
  }, [logout, loadUserFromToken]);

  useEffect(() => {
    const initAuth = async () => {
      const accessToken = localStorage.getItem('loo_access');
      const refreshTok = localStorage.getItem('loo_refresh');

      if (!accessToken && !refreshTok) {
        setLoading(false);
        return;
      }

      if (accessToken && !isTokenExpired(accessToken)) {
        loadUserFromToken(accessToken);
        setLoading(false);
        return;
      }

      if (refreshTok) {
        await refreshToken();
      }

      setLoading(false);
    };

    initAuth();
  }, [loadUserFromToken, refreshToken]);

  const login = useCallback(async (email, password) => {
    const response = await axios.post('/api/auth/login/', { email, password });
    const { access, refresh } = response.data;
    localStorage.setItem('loo_access', access);
    if (refresh) {
      localStorage.setItem('loo_refresh', refresh);
    }
    loadUserFromToken(access);
    const payload = decodeJWT(access);
    return payload;
  }, [loadUserFromToken]);

  const isAdmin = useCallback(() => {
    return user?.role === 'admin';
  }, [user]);

  const isPartner = useCallback(() => {
    return user?.role === 'partner';
  }, [user]);

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    refreshToken,
    isAdmin,
    isPartner,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
