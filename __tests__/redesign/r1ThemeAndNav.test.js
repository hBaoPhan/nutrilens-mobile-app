import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { render, screen, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider, useTheme, THEME_STORAGE_KEY } from '../../src/context/ThemeContext';
import { LIGHT_COLORS, DARK_COLORS, TYPOGRAPHY } from '../../src/styles/theme';
import { BottomNavBar } from '../../src/components/navigation/BottomNavBar';

function ThemeProbe() {
  const { themeMode, isDark, colors, toggleTheme } = useTheme();
  return (
    <View>
      <Text testID="theme-mode">{themeMode}</Text>
      <Text testID="theme-bg">{colors.background}</Text>
      <Text testID="theme-dark">{isDark ? 'DARK' : 'LIGHT'}</Text>
      <TouchableOpacity testID="btn-toggle-theme" onPress={toggleTheme}>
        <Text>Toggle</Text>
      </TouchableOpacity>
    </View>
  );
}

describe('R1: Culinary Precision Theme Tokens, ThemeContext & BottomNavBar', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test('exports Culinary Precision Light/Dark semantic palettes and tabular-nums typography', () => {
    expect(LIGHT_COLORS.background).toBe('#F3F4F1');
    expect(LIGHT_COLORS.primary).toBe('#E04F26');
    expect(LIGHT_COLORS.water).toBe('#0284C7');
    expect(LIGHT_COLORS.success).toBe('#15803D');
    expect(LIGHT_COLORS.danger).toBe('#B91C1C');
    expect(DARK_COLORS.background).toBe('#111513');
    expect(TYPOGRAPHY.tabularNums.fontVariant).toContain('tabular-nums');
  });

  test('ThemeProvider toggles Light/Dark mode and persists to AsyncStorage', async () => {
    await render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme-mode').props.children).toBe('light');
    expect(screen.getByTestId('theme-bg').props.children).toBe('#F3F4F1');

    await fireEvent.press(screen.getByTestId('btn-toggle-theme'));
    expect(screen.getByTestId('theme-mode').props.children).toBe('dark');
    expect(screen.getByTestId('theme-bg').props.children).toBe('#111513');

    const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    expect(stored).toBe('dark');
  });

  test('BottomNavBar renders all 5 slots with hitSlop and dispatches tab & scanner actions', async () => {
    const onTabSelect = jest.fn();
    const onOpenScanner = jest.fn();

    await render(
      <ThemeProvider>
        <BottomNavBar
          activeTab="Home"
          onTabSelect={onTabSelect}
          onOpenScanner={onOpenScanner}
        />
      </ThemeProvider>
    );

    await fireEvent.press(screen.getByTestId('nav-tab-diary'));
    await fireEvent.press(screen.getByTestId('nav-tab-insights'));
    await fireEvent.press(screen.getByTestId('nav-tab-profile'));
    await fireEvent.press(screen.getByTestId('nav-fab-scanner'));

    expect(onTabSelect).toHaveBeenCalledWith('Diary');
    expect(onTabSelect).toHaveBeenCalledWith('Insights');
    expect(onTabSelect).toHaveBeenCalledWith('Profile');
    expect(onOpenScanner).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('nav-fab-scanner').props.hitSlop).toBeTruthy();
  });
});
