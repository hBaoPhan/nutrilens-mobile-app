import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  httpClient,
  AUTH_TOKEN_STORAGE_KEY,
  REFRESH_TOKEN_STORAGE_KEY,
} from '../../src/services/httpClient';
import { authService, USER_STORAGE_KEY } from '../../src/services/authService';
import { API_ENDPOINTS } from '../../src/config/api';
import { AccountEditModal } from '../../src/components/profile/AccountEditModal';
import { ChangePasswordModal } from '../../src/components/profile/ChangePasswordModal';

describe('P2: Device Headers, Refresh Token Rotation, Server Logout & Account/Password Modals', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    httpClient.setRefreshHandler(null);
    httpClient.setOnUnauthorized(null);
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('login attaches X-Device-Name & X-Device-Platform headers and stores refreshToken', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({
          token: 'access-1',
          refreshToken: 'refresh-1',
          username: 'baophan',
        }),
    });

    await authService.login('baophan', 'secret123');
    const [, init] = global.fetch.mock.calls[0];

    expect(init.headers['X-Device-Name']).toContain('NutriLens RN');
    expect(init.headers['X-Device-Platform']).toBeTruthy();
    expect(await AsyncStorage.getItem(AUTH_TOKEN_STORAGE_KEY)).toBe('access-1');
    expect(await AsyncStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)).toBe('refresh-1');
  });

  test('automatically refreshes rotated token on HTTP 401 and retries original request', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'expired-jwt');
    await AsyncStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, 'valid-refresh');
    httpClient.setRefreshHandler(() => authService.refreshSession());

    global.fetch
      // 1. Original call returns 401
      .mockResolvedValueOnce({
        ok: false,
        status: 401,
        text: async () => JSON.stringify({ message: 'Expired' }),
      })
      // 2. POST /api/v1/auth/refresh returns new pair
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify({
            token: 'fresh-jwt',
            refreshToken: 'fresh-refresh',
            username: 'baophan',
          }),
      })
      // 3. Retried original call succeeds with fresh-jwt
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => JSON.stringify([{ id: 1 }]),
      });

    const logs = await httpClient.get(API_ENDPOINTS.MEAL_LOGS);
    expect(logs).toEqual([{ id: 1 }]);
    expect(global.fetch.mock.calls[1][0]).toContain('/api/v1/auth/refresh');
    expect(global.fetch.mock.calls[2][1].headers.Authorization).toBe('Bearer fresh-jwt');
    expect(await AsyncStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)).toBe('fresh-refresh');
  });

  test('logout notifies server POST /api/v1/auth/logout with refreshToken and clears local session', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-active');
    await AsyncStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, 'ref-active');
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify({ username: 'u1' }));

    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ success: true }),
    });

    await authService.logout();

    expect(global.fetch.mock.calls[0][0]).toContain('/api/v1/auth/logout');
    expect(JSON.parse(global.fetch.mock.calls[0][1].body)).toEqual({
      refreshToken: 'ref-active',
    });
    expect(await AsyncStorage.getItem(AUTH_TOKEN_STORAGE_KEY)).toBeNull();
    expect(await AsyncStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)).toBeNull();
    expect(await AsyncStorage.getItem(USER_STORAGE_KEY)).toBeNull();
  });

  test('AccountEditModal validates and calls PUT /api/v1/auth/account', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-acc');
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({ fullName: 'Phan Gia Bảo', email: 'bao@nutrilen.app' }),
    });

    const onClose = jest.fn();
    await render(
      <AccountEditModal
        visible
        user={{ fullName: 'Old', email: 'old@mail.com' }}
        onSave={(payload) => authService.updateAccountInfo(payload)}
        onClose={onClose}
      />
    );

    // Invalid email triggers error banner
    await fireEvent.changeText(screen.getByTestId('input-account-email'), 'not-an-email');
    await fireEvent.press(screen.getByTestId('btn-account-save'));
    expect(await screen.findByTestId('account-edit-error')).toBeTruthy();

    // Valid values submit PUT /api/v1/auth/account
    await fireEvent.changeText(screen.getByTestId('input-account-fullname'), 'Phan Gia Bảo');
    await fireEvent.changeText(screen.getByTestId('input-account-email'), 'bao@nutrilen.app');
    await fireEvent.press(screen.getByTestId('btn-account-save'));

    expect(global.fetch.mock.calls[0][0]).toContain('/api/v1/auth/account');
    expect(global.fetch.mock.calls[0][1].method).toBe('PUT');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('ChangePasswordModal validates mismatch and calls PUT /api/v1/auth/change-password', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-pw');
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ success: true }),
    });

    const onClose = jest.fn();
    await render(
      <ChangePasswordModal
        visible
        onSubmit={(payload) => authService.changePassword(payload)}
        onClose={onClose}
      />
    );

    await fireEvent.changeText(screen.getByTestId('input-current-password'), 'oldpass');
    await fireEvent.changeText(screen.getByTestId('input-new-password'), 'newpass123');
    await fireEvent.changeText(screen.getByTestId('input-confirm-password'), 'mismatch');
    await fireEvent.press(screen.getByTestId('btn-password-save'));
    expect(await screen.findByTestId('change-password-error')).toBeTruthy();

    await fireEvent.changeText(screen.getByTestId('input-confirm-password'), 'newpass123');
    await fireEvent.press(screen.getByTestId('btn-password-save'));

    expect(global.fetch.mock.calls[0][0]).toContain('/api/v1/auth/change-password');
    expect(global.fetch.mock.calls[0][1].method).toBe('PUT');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
