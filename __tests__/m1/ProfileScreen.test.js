import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ConfigProvider } from '../../src/context/ConfigContext';
import { AuthProvider } from '../../src/context/AuthContext';
import { ProfileScreen } from '../../src/screens/ProfileScreen';

async function renderProfile(props = {}) {
  return render(
    <ConfigProvider>
      <AuthProvider>
        <ProfileScreen {...props} />
      </AuthProvider>
    </ConfigProvider>
  );
}

describe('Module 1: ProfileScreen UI & Flows', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('shows validation error banner when submitting empty login form', async () => {
    await renderProfile();

    await fireEvent.press(screen.getByTestId('btn-submit-login'));
    const banner = await screen.findByTestId('profile-error-banner');
    expect(banner).toBeTruthy();
  });

  test('logs in, renders profile + health condition chips, toggles GOUT, and logs out', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({
          token: 'jwt-user1',
          username: 'user1',
          fullName: 'Người Dùng 1',
          email: 'user1@nutrilens.vn',
          weightKg: 68,
          heightCm: 172,
          dailyCalorieGoal: 2100,
          gender: 'MALE',
          age: 26,
          healthConditions: '',
          allergies: '',
        }),
    });

    await renderProfile();

    await fireEvent.changeText(screen.getByTestId('input-login-username'), 'user1');
    await fireEvent.changeText(screen.getByTestId('input-login-password'), 'password123');
    await fireEvent.press(screen.getByTestId('btn-submit-login'));

    const goutChip = await screen.findByTestId('chip-condition-GOUT');
    await fireEvent.press(goutChip);

    const summary = await screen.findByTestId('health-summary-banner');
    expect(summary).toBeTruthy();

    await fireEvent.press(screen.getByTestId('btn-logout'));
    await waitFor(() => {
      expect(screen.queryByTestId('btn-submit-login')).toBeTruthy();
    });
  });

  test('runs live server ping check and displays success banner', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify([{ id: 1 }, { id: 2 }, { id: 3 }]),
    });

    await renderProfile();
    await fireEvent.press(screen.getByTestId('btn-ping-server'));

    const statusBox = await screen.findByTestId('ping-status-box');
    expect(statusBox).toBeTruthy();
  });
});
