import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ConfigProvider } from '../../src/context/ConfigContext';
import { AuthProvider } from '../../src/context/AuthContext';
import { NutritionProvider } from '../../src/context/NutritionContext';
import { HomeScreen } from '../../src/screens/HomeScreen';
import { BottomNavBar } from '../../src/components/navigation/BottomNavBar';

describe('Module 3: HomeScreen Dashboard, Water Tracker & 5-Tab BottomNavBar', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify([]),
    });
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('renders HomeScreen and supports optimistic +250ml, +500ml, and Reset water actions', async () => {
    await render(
      <ConfigProvider>
        <AuthProvider>
          <NutritionProvider>
            <HomeScreen onNavigateTab={jest.fn()} />
          </NutritionProvider>
        </AuthProvider>
      </ConfigProvider>
    );

    const amountNode = await screen.findByTestId('water-amount-text');
    expect(amountNode.props.children.join('')).toContain('0 /');

    await fireEvent.press(screen.getByTestId('btn-water-add-250'));
    expect(screen.getByTestId('water-amount-text').props.children.join('')).toContain('250 /');

    await fireEvent.press(screen.getByTestId('btn-water-add-500'));
    expect(screen.getByTestId('water-amount-text').props.children.join('')).toContain('750 /');

    await fireEvent.press(screen.getByTestId('btn-water-reset'));
    expect(screen.getByTestId('water-amount-text').props.children.join('')).toContain('0 /');
  });

  test('5-slot BottomNavBar triggers Home, Diary, Scanner FAB, Insights, and Profile callbacks', async () => {
    const onTabSelect = jest.fn();
    const onOpenScanner = jest.fn();

    await render(
      <BottomNavBar
        activeTab="Home"
        onTabSelect={onTabSelect}
        onOpenScanner={onOpenScanner}
      />
    );

    await fireEvent.press(screen.getByTestId('nav-tab-diary'));
    expect(onTabSelect).toHaveBeenCalledWith('Diary');

    await fireEvent.press(screen.getByTestId('nav-fab-scanner'));
    expect(onOpenScanner).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByTestId('nav-tab-insights'));
    expect(onTabSelect).toHaveBeenCalledWith('Insights');

    await fireEvent.press(screen.getByTestId('nav-tab-profile'));
    expect(onTabSelect).toHaveBeenCalledWith('Profile');
  });
});
