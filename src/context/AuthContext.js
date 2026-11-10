import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

const DEFAULT_GUEST = {
  username: 'Khách',
  fullName: 'Khách (Chưa đăng nhập)',
  email: '',
  role: 'ROLE_USER',
  weightKg: 65.0,
  heightCm: 170.0,
  dailyCalorieGoal: 2000,
  gender: 'MALE',
  age: 25,
  activityLevel: 'SEDENTARY',
  fitnessGoal: 'MAINTAIN',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(DEFAULT_GUEST);
  const [token, setToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAuth() {
      try {
        const storedToken = await authService.getStoredToken();
        const storedUser = await authService.getStoredUser();

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(storedUser);
          setIsAuthenticated(true);
        } else {
          setUser(DEFAULT_GUEST);
          setIsAuthenticated(false);
        }
      } catch (e) {
        console.warn('[NutriLens] Failed to restore session:', e);
      } finally {
        setLoading(false);
      }
    }
    loadAuth();
  }, []);

  const login = async (username, password) => {
    setLoading(true);
    try {
      const data = await authService.login(username, password);
      setToken(data.token);
      setUser(data);
      setIsAuthenticated(true);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const register = async (regData) => {
    setLoading(true);
    try {
      const data = await authService.register(regData);
      setToken(data.token);
      setUser(data);
      setIsAuthenticated(true);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (profileData) => {
    setLoading(true);
    try {
      const updated = await authService.updateProfile(user.username, profileData);
      setUser(updated);
      return updated;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await authService.logout();
    setToken(null);
    setUser(DEFAULT_GUEST);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        loading,
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
