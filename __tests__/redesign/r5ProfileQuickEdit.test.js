import React from 'react';
import { Alert } from 'react-native';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider } from '../../src/context/ThemeContext';
import { ConfigProvider } from '../../src/context/ConfigContext';
import { AuthProvider } from '../../src/context/AuthContext';
import { NutritionProvider } from '../../src/context/NutritionContext';
import { ProfileScreen } from '../../src/screens/ProfileScreen';
import { AUTH_TOKEN_STORAGE_KEY } from '../../src/services/httpClient';
import { USER_STORAGE_KEY } from '../../src/services/authService';
import { calculateDailyCalorieTarget } from '../../src/utils/biometricsCalculator';

describe('R5: Profile Fast 1-Tap "Sửa Thông Tin", Auto Calorie & Collapsible Health Edit', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('replaces 5-step wizard button with quick "Sửa Thông Tin" inline form and saves updates', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-r5');
    await AsyncStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({
        token: 'jwt-r5',
        username: 'baoph',
        fullName: 'Bảo Phan',
        email: 'baoph@nutrilen.app',
        weightKg: 68,
        heightCm: 173,
        age: 26,
        dailyCalorieGoal: 2000,
        gender: 'MALE',
        activityLevel: 'MODERATE',
        fitnessGoal: 'LOSE_WEIGHT',
      })
    );

    global.fetch.mockImplementation(async (url, init) => {
      if (url.includes('/api/v1/auth/profile') && init?.method === 'PUT') {
        const body = JSON.parse(init.body || '{}');
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({ username: 'baoph', ...body }),
        };
      }
      return { ok: true, status: 200, text: async () => JSON.stringify([]) };
    });

    await render(
      <ThemeProvider>
        <ConfigProvider>
          <AuthProvider>
            <NutritionProvider>
              <ProfileScreen onOpenWizard={jest.fn()} />
            </NutritionProvider>
          </AuthProvider>
        </ConfigProvider>
      </ThemeProvider>
    );

    // 5-step wizard button must NOT appear on Profile; fast "Sửa Thông Tin" button appears instead
    const quickEditBtn = await screen.findByTestId('btn-quick-edit-biometrics');
    expect(quickEditBtn).toBeTruthy();
    expect(screen.queryByTestId('btn-open-wizard')).toBeNull();
    expect(screen.queryByTestId('profile-quick-edit-form')).toBeNull();

    // Open 1-screen quick edit form: calorie goal must be auto-calculated (non-editable)
    await fireEvent.press(quickEditBtn);
    expect(await screen.findByTestId('profile-quick-edit-form')).toBeTruthy();
    expect(screen.queryByTestId('input-calorie-goal')).toBeNull();
    expect(screen.getByTestId('auto-calorie-goal-preview')).toBeTruthy();

    await fireEvent.changeText(screen.getByTestId('input-weight'), '75');
    await fireEvent.press(screen.getByTestId('btn-save-biometrics-quick'));

    await waitFor(() => {
      expect(screen.queryByTestId('profile-quick-edit-form')).toBeNull();
    });

    const putCall = global.fetch.mock.calls.find(
      ([u, i]) => u.includes('/api/v1/auth/profile') && i?.method === 'PUT'
    );
    expect(putCall).toBeTruthy();
    const sentPayload = JSON.parse(putCall[1].body);
    const expectedAutoKcal = calculateDailyCalorieTarget(
      75,
      173,
      26,
      'MALE',
      'MODERATE',
      'LOSE_WEIGHT'
    );
    expect(sentPayload.dailyCalorieGoal).toBe(expectedAutoKcal);

    // Health conditions & allergies chips remain collapsed until tapping "Sửa Bệnh Lý & Dị Ứng"
    expect(screen.queryByTestId('profile-health-edit-form')).toBeNull();
    expect(screen.queryByTestId('chip-condition-DIABETES')).toBeNull();
    await fireEvent.press(screen.getByTestId('btn-edit-health'));
    expect(await screen.findByTestId('profile-health-edit-form')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('chip-condition-DIABETES'));
    await fireEvent.press(screen.getByTestId('btn-save-profile'));
    await waitFor(() => {
      expect(screen.queryByTestId('profile-health-edit-form')).toBeNull();
    });

    // Theme switcher toggles Light <-> Dark cleanly
    const themeBtn = screen.getByTestId('btn-toggle-theme');
    expect(screen.getByText('Chế độ Sáng')).toBeTruthy();
    await fireEvent.press(themeBtn);
    expect(await screen.findByText('Chế độ Tối')).toBeTruthy();

    alertSpy.mockRestore();
  });
});
