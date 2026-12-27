import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ConfigProvider } from '../../src/context/ConfigContext';
import { AuthProvider } from '../../src/context/AuthContext';
import { BiometricsWizardModal } from '../../src/components/wizard/BiometricsWizardModal';
import { AUTH_TOKEN_STORAGE_KEY } from '../../src/services/httpClient';
import { USER_STORAGE_KEY } from '../../src/services/authService';

describe('Module 2: BiometricsWizardModal 5-Step Flow', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('navigates Steps 1 -> 5, computes medical metrics, and syncs profile to backend', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-wiz');
    await AsyncStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({
        token: 'jwt-wiz',
        username: 'tester',
        fullName: 'Tester',
        weightKg: 65,
        heightCm: 170,
        age: 25,
        gender: 'MALE',
      })
    );

    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ username: 'tester', dailyCalorieGoal: 1900 }),
    });

    const onClose = jest.fn();
    const onCompleted = jest.fn();

    await render(
      <ConfigProvider>
        <AuthProvider>
          <BiometricsWizardModal visible onClose={onClose} onCompleted={onCompleted} />
        </AuthProvider>
      </ConfigProvider>
    );

    // Step 1: Select Female & increment age
    await fireEvent.press(screen.getByTestId('wizard-gender-FEMALE'));
    await fireEvent.press(screen.getByTestId('wizard-age-plus'));
    await fireEvent.press(screen.getByTestId('wizard-btn-next'));

    // Step 2: Height
    await fireEvent.press(screen.getByTestId('wizard-height-plus'));
    await fireEvent.press(screen.getByTestId('wizard-btn-next'));

    // Step 3: Weight
    await fireEvent.press(screen.getByTestId('wizard-weight-plus'));
    await fireEvent.press(screen.getByTestId('wizard-btn-next'));

    // Step 4: Goal & Activity -> Live auto-calculated calorie preview visible -> Calculate & Sync
    await fireEvent.press(screen.getByTestId('wizard-goal-LOSE_WEIGHT'));
    await fireEvent.press(screen.getByTestId('wizard-act-MODERATE'));
    expect(screen.getByTestId('wizard-live-estimate')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('wizard-btn-calculate'));

    // Step 5: Clinical Blueprint summary rendered (Calorie target, Water goal & Macros)
    const summary = await screen.findByTestId('wizard-step5-summary');
    expect(summary).toBeTruthy();
    expect(screen.getByTestId('wizard-summary-cal-target')).toBeTruthy();
    expect(screen.getByText('Mục tiêu Nước')).toBeTruthy();
    expect(global.fetch).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByTestId('wizard-btn-start-app'));
    expect(onCompleted).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
