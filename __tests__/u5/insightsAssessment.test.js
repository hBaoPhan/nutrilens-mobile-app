import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ConfigProvider } from '../../src/context/ConfigContext';
import { AuthProvider } from '../../src/context/AuthContext';
import { NutritionProvider } from '../../src/context/NutritionContext';
import { InsightsScreen } from '../../src/screens/InsightsScreen';
import {
  computeWeeklyInsights,
  getWeeklyAssessment,
} from '../../src/utils/insightsCalculator';
import { formatIsoDate } from '../../src/utils/calendarUtils';
import { AUTH_TOKEN_STORAGE_KEY } from '../../src/services/httpClient';
import { USER_STORAGE_KEY } from '../../src/services/authService';
import { insightsStyles } from '../../src/styles/insights.styles';
import { homeStyles } from '../../src/styles/home.styles';
import { diaryStyles } from '../../src/styles/diary.styles';
import { profileStyles } from '../../src/styles/profile.styles';
import { wizardStyles } from '../../src/styles/wizard.styles';

describe('U5: Weekly Insights Trend Assessment Card & App-Wide +2px Typography Scale', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('getWeeklyAssessment classifies neutral, deficit (<-700), surplus (>700), and balanced tiers', () => {
    const ref = new Date(2026, 11, 13);

    const empty = computeWeeklyInsights([], 2000, ref);
    expect(getWeeklyAssessment(empty).tone).toBe('neutral');

    const deficitWeekly = computeWeeklyInsights(
      [
        { id: 1, loggedAt: '2026-12-13T12:00:00', totalKcal: 1100 },
        { id: 2, loggedAt: '2026-12-12T12:00:00', totalKcal: 1200 },
      ],
      2000,
      ref
    );
    expect(deficitWeekly.netWeeklyDelta).toBe(-1700);
    expect(getWeeklyAssessment(deficitWeekly).tone).toBe('deficit');

    const surplusWeekly = computeWeeklyInsights(
      [
        { id: 1, loggedAt: '2026-12-13T12:00:00', totalKcal: 2600 },
        { id: 2, loggedAt: '2026-12-12T12:00:00', totalKcal: 2500 },
      ],
      2000,
      ref
    );
    expect(surplusWeekly.netWeeklyDelta).toBe(1100);
    expect(getWeeklyAssessment(surplusWeekly).tone).toBe('surplus');

    const balancedWeekly = computeWeeklyInsights(
      [
        { id: 1, loggedAt: '2026-12-13T12:00:00', totalKcal: 2050 },
        { id: 2, loggedAt: '2026-12-12T12:00:00', totalKcal: 1920 },
      ],
      2000,
      ref
    );
    expect(balancedWeekly.netWeeklyDelta).toBe(-30);
    expect(getWeeklyAssessment(balancedWeekly).tone).toBe('balanced');
  });

  test('renders InsightsScreen trend assessment card and jumps to Diary via CTA button', async () => {
    const todayIso = formatIsoDate(new Date());
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-u5');
    await AsyncStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ token: 'jwt-u5', username: 'baoph', dailyCalorieGoal: 2000 })
    );

    global.fetch.mockImplementation(async (url) => {
      if (url.includes('/meal-logs')) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify([
              { id: 1, loggedAt: `${todayIso}T08:00:00`, totalKcal: 1980 },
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

    expect(await screen.findByTestId('insights-assessment-card')).toBeTruthy();
    expect(screen.getByText('💡 Nhận Xét & Xu Hướng Dinh Dưỡng')).toBeTruthy();
    expect(screen.getByTestId('insights-assessment-stats')).toBeTruthy();
    expect(screen.getByTestId('insights-assessment-advice')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('insights-btn-jump-diary'));
    expect(onNavigateTab).toHaveBeenCalledWith('Diary');
  });

  test('enforces +2px readability typography scale across core stylesheets', () => {
    expect(insightsStyles.headerTitle.fontSize).toBeGreaterThanOrEqual(22);
    expect(insightsStyles.assessmentAdvice.fontSize).toBeGreaterThanOrEqual(14);
    expect(homeStyles.tipDescription.fontSize).toBeGreaterThanOrEqual(14);
    expect(diaryStyles.dishTitle.fontSize).toBeGreaterThanOrEqual(16);
    expect(profileStyles.formTitle.fontSize).toBeGreaterThanOrEqual(18);
    expect(wizardStyles.stepTitle.fontSize).toBeGreaterThanOrEqual(21);
  });
});
