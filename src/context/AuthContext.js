import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { authService } from '../services/authService';
import { httpClient } from '../services/httpClient';

const AuthContext = createContext(null);

export const DEFAULT_GUEST = {
  userId: null,
  username: 'Khách',
  fullName: 'Khách (Chưa đăng nhập)',
  email: '',
  role: 'ROLE_USER',
  weightKg: 65.0,
  heightCm: 170.0,
  dailyCalorieGoal: 0,
  gender: 'MALE',
  age: 25,
  activityLevel: 'SEDENTARY',
  fitnessGoal: 'MAINTAIN',
  healthConditions: '',
  allergies: '',
  authProvider: 'LOCAL',
  emailVerified: false,
};

function normalizeUserRecord(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_GUEST;
  return {
    ...DEFAULT_GUEST,
    ...raw,
    weightKg: parseFloat(raw.weightKg) || DEFAULT_GUEST.weightKg,
    heightCm: parseFloat(raw.heightCm) || DEFAULT_GUEST.heightCm,
    dailyCalorieGoal: parseInt(raw.dailyCalorieGoal, 10) || 2000,
    age: parseInt(raw.age, 10) || DEFAULT_GUEST.age,
    healthConditions: raw.healthConditions || '',
    allergies: raw.allergies || '',
    authProvider: raw.authProvider || 'LOCAL',
    emailVerified: Boolean(raw.emailVerified),
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(DEFAULT_GUEST);
  const [token, setToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isHydrating, setIsHydrating] = useState(true);
  const [loading, setLoading] = useState(true);
  const accountSwitchListenersRef = useRef(new Set());

  const notifyAccountSwitch = useCallback((nextUsername) => {
    accountSwitchListenersRef.current.forEach((listener) => {
      try {
        listener(nextUsername);
      } catch (e) {
        console.warn('[NutriLens] Account switch listener error:', e);
      }
    });
  }, []);

  const subscribeAccountSwitch = useCallback((listener) => {
    accountSwitchListenersRef.current.add(listener);
    return () => {
      accountSwitchListenersRef.current.delete(listener);
    };
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setToken(null);
    setUser(DEFAULT_GUEST);
    setIsAuthenticated(false);
    notifyAccountSwitch(null);
  }, [notifyAccountSwitch]);

  useEffect(() => {
    httpClient.setRefreshHandler(async () => {
      const freshToken = await authService.refreshSession();
      if (freshToken) {
        setToken(freshToken);
      }
      return freshToken;
    });

    httpClient.setOnUnauthorized(() => {
      logout();
    });

    return () => {
      httpClient.setRefreshHandler(null);
      httpClient.setOnUnauthorized(null);
    };
  }, [logout]);

  useEffect(() => {
    let mounted = true;
    async function loadAuth() {
      try {
        const [storedToken, storedUser] = await Promise.all([
          authService.getStoredToken(),
          authService.getStoredUser(),
        ]);

        if (!mounted) return;
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(normalizeUserRecord(storedUser));
          setIsAuthenticated(true);
        } else {
          setUser(DEFAULT_GUEST);
          setIsAuthenticated(false);
        }
      } catch (e) {
        console.warn('[NutriLens] Failed to restore session:', e);
      } finally {
        if (mounted) {
          setIsHydrating(false);
          setLoading(false);
        }
      }
    }
    loadAuth();
    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback(
    async (username, password) => {
      setLoading(true);
      try {
        const data = await authService.login(username, password);
        const normalized = normalizeUserRecord(data);
        setToken(data.token);
        setUser(normalized);
        setIsAuthenticated(true);
        notifyAccountSwitch(normalized.username);
        return normalized;
      } finally {
        setLoading(false);
      }
    },
    [notifyAccountSwitch]
  );

  const register = useCallback(
    async (regData) => {
      setLoading(true);
      try {
        const data = await authService.register(regData);
        const normalized = normalizeUserRecord(data);
        setToken(data.token);
        setUser(normalized);
        setIsAuthenticated(true);
        notifyAccountSwitch(normalized.username);
        return normalized;
      } finally {
        setLoading(false);
      }
    },
    [notifyAccountSwitch]
  );

  const requestRegistrationOtp = useCallback(async (regData) => {
    setLoading(true);
    try {
      return await authService.requestRegistrationOtp(regData);
    } finally {
      setLoading(false);
    }
  }, []);

  const verifyRegistrationOtp = useCallback(
    async ({ email, otpCode }) => {
      setLoading(true);
      try {
        const data = await authService.verifyRegistrationOtp({ email, otpCode });
        const normalized = normalizeUserRecord(data);
        setToken(data.token);
        setUser(normalized);
        setIsAuthenticated(true);
        notifyAccountSwitch(normalized.username);
        return normalized;
      } finally {
        setLoading(false);
      }
    },
    [notifyAccountSwitch]
  );

  const loginWithGoogle = useCallback(
    async (idToken) => {
      setLoading(true);
      try {
        const data = await authService.loginWithGoogle(idToken);
        const normalized = normalizeUserRecord(data);
        setToken(data.token);
        setUser(normalized);
        setIsAuthenticated(true);
        notifyAccountSwitch(normalized.username);
        return normalized;
      } finally {
        setLoading(false);
      }
    },
    [notifyAccountSwitch]
  );

  const updateProfile = useCallback(
    async (profileData) => {
      setLoading(true);
      try {
        const updated = await authService.updateProfile(user.username, profileData);
        const normalized = normalizeUserRecord(updated);
        setUser(normalized);
        return normalized;
      } finally {
        setLoading(false);
      }
    },
    [user.username]
  );

  const updateAccountInfo = useCallback(async ({ fullName, email }) => {
    setLoading(true);
    try {
      const updated = await authService.updateAccountInfo({ fullName, email });
      const normalized = normalizeUserRecord(updated);
      setUser(normalized);
      return normalized;
    } finally {
      setLoading(false);
    }
  }, []);

  const changePassword = useCallback(
    async ({ currentPassword, newPassword, confirmPassword }) => {
      setLoading(true);
      try {
        return await authService.changePassword({
          currentPassword,
          newPassword,
          confirmPassword,
        });
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isHydrating,
        loading,
        login,
        register,
        requestRegistrationOtp,
        verifyRegistrationOtp,
        loginWithGoogle,
        updateProfile,
        updateAccountInfo,
        changePassword,
        logout,
        subscribeAccountSwitch,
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
