import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { computeActivityStreak } from '../../src/utils/streakCalculator';
import { StreakFlameBadge } from '../../src/components/common/StreakFlameBadge';
import { ConfigProvider } from '../../src/context/ConfigContext';
import { AuthProvider } from '../../src/context/AuthContext';
import { NutritionProvider } from '../../src/context/NutritionContext';
import { HomeScreen } from '../../src/screens/HomeScreen';
import { ProfileScreen } from '../../src/screens/ProfileScreen';
import { formatIsoDate } from '../../src/utils/calendarUtils';
import { AUTH_TOKEN_STORAGE_KEY } from '../../src/services/httpClient';
import { USER_STORAGE_KEY } from '../../src/services/authService';

describe('P4: Streak Flame, Home Recommendation Order & Profile Targets / Modals', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('computes active, unbroken, and broken activity streaks accurately', () => {
    const ref = new Date(2026, 11, 4); // 2026-12-04

    expect(computeActivityStreak([], ref)).toEqual({
      streakDays: 0,
      isActiveToday: false,
      totalLoggedDays: 0,
    });

    const active3 = computeActivityStreak(
      [
        { loggedAt: '2026-12-04T08:00:00' },
        { loggedAt: '2026-12-03T12:00:00' },
        { loggedAt: '2026-12-02T19:00:00' },
        { loggedAt: '2026-11-30T12:00:00' }, // gap breaks before Dec 2
      ],
      ref
    );
    expect(active3).toEqual({
      streakDays: 3,
      isActiveToday: true,
      totalLoggedDays: 4,
    });

    const dormantYesterday = computeActivityStreak(
      [
        { loggedAt: '2026-12-03T12:00:00' },
        { loggedAt: '2026-12-02T12:00:00' },
      ],
      ref
    );
    expect(dormantYesterday).toEqual({
      streakDays: 2,
      isActiveToday: false,
      totalLoggedDays: 2,
    });
  });

  test('renders StreakFlameBadge with count and burning label', async () => {
    await render(<StreakFlameBadge streakDays={5} isActiveToday showLabel />);
    expect(screen.getByTestId('streak-flame-badge-count').props.children).toBe(5);
    expect(screen.getByText('ngày liên tiếp')).toBeTruthy();
  });

  test('renders HomeScreen with top-right StreakFlame and Recommendation positioned ABOVE Tip', async () => {
    const todayIso = formatIsoDate(new Date());
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-home');
    await AsyncStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ token: 'jwt-home', username: 'user1', dailyCalorieGoal: 2000 })
    );

    global.fetch.mockImplementation(async (url) => {
      if (url.includes('/meal-logs')) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify([{ id: 1, loggedAt: `${todayIso}T09:00:00`, totalKcal: 400 }]),
        };
      }
      if (url.includes('/recommendations/next-meal')) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              targetMealType: 'Bữa Trưa',
              targetMealKcal: 650,
              aiReasoningSummary: 'Cân bằng đạm nạc và rau xanh.',
              recommendedDishes: [{ foodCode: 'PHO_BO', displayName: 'Phở Bò', estimatedKcal: 520 }],
            }),
        };
      }
      return { ok: true, status: 200, text: async () => JSON.stringify([]) };
    });

    await render(
      <ConfigProvider>
        <AuthProvider>
          <NutritionProvider>
            <HomeScreen onNavigateTab={jest.fn()} />
          </NutritionProvider>
        </AuthProvider>
      </ConfigProvider>
    );

    expect(await screen.findByTestId('home-streak-flame')).toBeTruthy();
    expect(await screen.findByTestId('btn-notifications-bell')).toBeTruthy();
    const headerActions = screen.getAllByTestId(/^(home-streak-flame|btn-notifications-bell)$/);
    expect(headerActions.map((node) => node.props.testID)).toEqual([
      'home-streak-flame',
      'btn-notifications-bell',
    ]);
    expect(await screen.findByTestId('home-section-recommendation')).toBeTruthy();
    expect(await screen.findByTestId('home-section-tip')).toBeTruthy();

    // Verify Recommendation appears strictly BEFORE Tip in document order
    const orderedSections = screen.getAllByTestId(/^home-section-/);
    expect(orderedSections.map((node) => node.props.testID)).toEqual([
      'home-section-recommendation',
      'home-section-tip',
    ]);
  });

  test('ProfileScreen opens AccountEditModal and ChangePasswordModal cleanly', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-prof');
    await AsyncStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({
        token: 'jwt-prof',
        username: 'user1',
        fullName: 'User One',
        email: 'u1@nutrilen.app',
        dailyCalorieGoal: 2000,
      })
    );

    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify([]),
    });

    await render(
      <ConfigProvider>
        <AuthProvider>
          <NutritionProvider>
            <ProfileScreen onOpenWizard={jest.fn()} />
          </NutritionProvider>
        </AuthProvider>
      </ConfigProvider>
    );

    expect(await screen.findByTestId('profile-streak-flame')).toBeTruthy();
    expect(screen.getByTestId('profile-nutrition-targets-card')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('btn-open-account-edit'));
    expect(await screen.findByTestId('account-edit-modal')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('btn-account-cancel'));

    await fireEvent.press(screen.getByTestId('btn-open-change-password'));
    expect(await screen.findByTestId('change-password-modal')).toBeTruthy();
  });
});
