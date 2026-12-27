import React from 'react';
import { Alert } from 'react-native';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ConfigProvider } from '../../src/context/ConfigContext';
import { AuthProvider } from '../../src/context/AuthContext';
import { NutritionProvider } from '../../src/context/NutritionContext';
import { ProfileScreen } from '../../src/screens/ProfileScreen';

async function renderProfile(props = {}) {
  return render(
    <ConfigProvider>
      <AuthProvider>
        <NutritionProvider>
          <ProfileScreen {...props} />
        </NutritionProvider>
      </AuthProvider>
    </ConfigProvider>
  );
}

describe('Module 1: ProfileScreen UI & Flows', () => {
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

  test('shows validation error banner when submitting empty login form and hides manual IP card', async () => {
    await renderProfile();

    await fireEvent.press(screen.getByTestId('btn-submit-login'));
    const banner = await screen.findByTestId('profile-error-banner');
    expect(banner).toBeTruthy();
    expect(screen.queryByTestId('input-server-ip')).toBeNull();
  });

  test('logs in, shows nutrition targets & health chips, confirms logout via dialog, and returns to login', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((title, msg, buttons) => {
      if (Array.isArray(buttons)) {
        const confirmBtn = buttons.find((b) => b.style === 'destructive');
        if (confirmBtn && confirmBtn.onPress) confirmBtn.onPress();
      }
    });

    global.fetch.mockImplementation(async (url) => {
      if (url.includes('/api/v1/auth/login')) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              token: 'jwt-user1',
              refreshToken: 'ref-user1',
              username: 'user1',
              fullName: 'Người Dùng 1',
              email: 'user1@nutrilen.app',
              weightKg: 68,
              heightCm: 172,
              dailyCalorieGoal: 2100,
              gender: 'MALE',
              age: 26,
              healthConditions: '',
              allergies: '',
            }),
        };
      }
      return { ok: true, status: 200, text: async () => JSON.stringify([]) };
    });

    await renderProfile();

    await fireEvent.changeText(screen.getByTestId('input-login-username'), 'user1');
    await fireEvent.changeText(screen.getByTestId('input-login-password'), 'password123');
    await fireEvent.press(screen.getByTestId('btn-submit-login'));

    expect(await screen.findByTestId('profile-nutrition-targets-card')).toBeTruthy();

    // Health condition chips stay hidden until the user taps "Sửa Bệnh Lý & Dị Ứng"
    expect(screen.queryByTestId('chip-condition-GOUT')).toBeNull();
    await fireEvent.press(await screen.findByTestId('btn-edit-health'));

    const goutChip = await screen.findByTestId('chip-condition-GOUT');
    await fireEvent.press(goutChip);
    expect(await screen.findByTestId('health-summary-banner')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('btn-logout'));
    await waitFor(() => {
      expect(screen.queryByTestId('btn-submit-login')).toBeTruthy();
    });

    alertSpy.mockRestore();
  });
});
