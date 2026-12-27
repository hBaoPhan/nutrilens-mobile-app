import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LIGHT_COLORS, DARK_COLORS } from '../styles/theme';

export const THEME_STORAGE_KEY = 'nutrilens_theme_mode';

const DEFAULT_THEME_VALUE = {
  themeMode: 'light',
  isDark: false,
  colors: LIGHT_COLORS,
  setThemeMode: () => {},
  toggleTheme: () => {},
};

const ThemeContext = createContext(DEFAULT_THEME_VALUE);

export function ThemeProvider({ children, initialMode = 'light' }) {
  const [themeMode, setThemeModeState] = useState(
    initialMode === 'dark' ? 'dark' : 'light'
  );

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((stored) => {
        if (!mounted) return;
        if (stored === 'dark' || stored === 'light') {
          setThemeModeState(stored);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const setThemeMode = useCallback((nextMode) => {
    const resolved = nextMode === 'dark' ? 'dark' : 'light';
    setThemeModeState(resolved);
    AsyncStorage.setItem(THEME_STORAGE_KEY, resolved).catch(() => {});
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeModeState((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      AsyncStorage.setItem(THEME_STORAGE_KEY, next).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      themeMode,
      isDark: themeMode === 'dark',
      colors: themeMode === 'dark' ? DARK_COLORS : LIGHT_COLORS,
      setThemeMode,
      toggleTheme,
    }),
    [themeMode, setThemeMode, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext) || DEFAULT_THEME_VALUE;
}
