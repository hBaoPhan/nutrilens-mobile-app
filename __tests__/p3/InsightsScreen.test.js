import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ConfigProvider } from '../../src/context/ConfigContext';
import { AuthProvider } from '../../src/context/AuthContext';
import { NutritionProvider } from '../../src/context/NutritionContext';
import { InsightsScreen } from '../../src/screens/InsightsScreen';
import {
  computeWeeklyInsights,
  INSIGHT_DAY_STATUS,
} from '../../src/utils/insightsCalculator';
import { formatIsoDate } from '../../src/utils/calendarUtils';
import { AUTH_TOKEN_STORAGE_KEY } from '../../src/services/httpClient';
import { USER_STORAGE_KEY } from '../../src/services/authService';

describe('P3: Weekly Insights Calculator & InsightsScreen', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('computes 7-day totals, average, and ON_TARGET / SURPLUS / DEFICIT statuses accurately', () => {
    const ref = new Date(2026, 11, 4); // 2026-12-04
    const logs = [
      { id: 1, loggedAt: '2026-12-04T12:00:00', totalKcal: 2050 }, // ON_TARGET (within ±10% of 2000)
      { id: 2, loggedAt: '2026-12-03T12:00:00', totalKcal: 2600 }, // SURPLUS
      { id: 3, loggedAt: '2026-12-02T12:00:00', totalKcal: 1200 }, // DEFICIT
    ];

    const res = computeWeeklyInsights(logs, 2000, ref);
    expect(res.days).toHaveLength(7);
    expect(res.weeklyTotalKcal).toBe(5850);
    expect(res.weeklyAverageKcal).toBe(1950);
    expect(res.daysLogged).toBe(3);
    expect(res.daysOnTarget).toBe(1);
    expect(res.days[6].status).toBe(INSIGHT_DAY_STATUS.ON_TARGET);
    expect(res.days[5].status).toBe(INSIGHT_DAY_STATUS.SURPLUS);
    expect(res.days[4].status).toBe(INSIGHT_DAY_STATUS.DEFICIT);
    expect(res.days[0].status).toBe(INSIGHT_DAY_STATUS.NONE);
  });

  test('renders guest empty prompt when unauthenticated', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify([]),
    });

    const onNavigateTab = jest.fn();
    await render(
      <ConfigProvider>
        <AuthProvider>
          <NutritionProvider>
            <InsightsScreen onNavigateTab={onNavigateTab} />
          </NutritionProvider>
        </AuthProvider>
      </ConfigProvider>
    );

    expect(await screen.findByTestId('insights-guest-empty')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('insights-btn-login'));
    expect(onNavigateTab).toHaveBeenCalledWith('Profile');
  });

  test('renders 7-day SVG bar chart & KPI cards for authenticated user and navigates to Diary on day tap', async () => {
    const todayIso = formatIsoDate(new Date());
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-ins');
    await AsyncStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ token: 'jwt-ins', username: 'user1', dailyCalorieGoal: 2000 })
    );

    global.fetch.mockImplementation(async (url) => {
      if (url.includes('/meal-logs')) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify([
              { id: 10, loggedAt: `${todayIso}T08:00:00`, totalKcal: 1950 },
            ]),
        };
      }
      return { ok: true, status: 200, text: async () => JSON.stringify([]) };
    });

    const onNavigateTab = jest.fn();
    await render(
      <ConfigProvider>
        <AuthProvider>
          <NutritionProvider>
            <InsightsScreen onNavigateTab={onNavigateTab} />
          </NutritionProvider>
        </AuthProvider>
      </ConfigProvider>
    );

    expect(await screen.findByTestId('insights-bar-chart')).toBeTruthy();
    expect(screen.getByTestId('insights-days-on-target').props.children.join('')).toBe('1/7');

    await fireEvent.press(screen.getByTestId(`insights-day-${todayIso}`));
    expect(onNavigateTab).toHaveBeenCalledWith('Diary');
  });
});
