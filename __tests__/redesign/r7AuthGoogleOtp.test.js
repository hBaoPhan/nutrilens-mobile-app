import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Google from 'expo-auth-session/providers/google';
import { ThemeProvider } from '../../src/context/ThemeContext';
import { ConfigProvider } from '../../src/context/ConfigContext';
import { AuthProvider } from '../../src/context/AuthContext';
import { AuthScreen } from '../../src/components/auth/AuthScreen';

function renderAuth(props = {}) {
  return render(
    <ThemeProvider>
      <ConfigProvider>
        <AuthProvider>
          <AuthScreen {...props} />
        </AuthProvider>
      </ConfigProvider>
    </ThemeProvider>
  );
}

describe('R7: Redesigned Login, 2-Step Email OTP Registration & Google Sign-In', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    Google.useIdTokenAuthRequest.mockReturnValue([{}, null, jest.fn()]);
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('completes 2-step Brevo Email OTP registration and opens Onboarding Wizard', async () => {
    const onOpenWizard = jest.fn();

    global.fetch.mockImplementation(async (url, init) => {
      if (url.includes('/api/v1/auth/register/request-otp') && init?.method === 'POST') {
        const body = JSON.parse(init.body || '{}');
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              success: true,
              message: 'Mã OTP 6 số đã được gửi tới email của bạn',
              email: body.email,
              expiresInSeconds: 300,
              resendCooldownSeconds: 60,
            }),
        };
      }
      if (url.includes('/api/v1/auth/register/verify-otp') && init?.method === 'POST') {
        const body = JSON.parse(init.body || '{}');
        return {
          ok: true,
          status: 201,
          text: async () =>
            JSON.stringify({
              success: true,
              token: 'jwt-otp-verified',
              refreshToken: 'ref-otp-verified',
              username: 'nguyenvana',
              fullName: 'Nguyễn Văn A',
              email: body.email,
              authProvider: 'LOCAL',
              emailVerified: true,
            }),
        };
      }
      return { ok: true, status: 200, text: async () => JSON.stringify([]) };
    });

    await renderAuth({ onOpenWizard });

    // Switch to Register tab and fill required fields
    await fireEvent.press(screen.getByTestId('tab-register'));
    await fireEvent.changeText(screen.getByTestId('input-reg-fullname'), 'Nguyễn Văn A');
    await fireEvent.changeText(screen.getByTestId('input-reg-username'), 'nguyenvana');
    await fireEvent.changeText(screen.getByTestId('input-reg-email'), 'a.nguyen@gmail.com');
    await fireEvent.changeText(screen.getByTestId('input-reg-password'), 'secret123');
    await fireEvent.press(screen.getByTestId('btn-submit-register'));

    // OTP verification screen appears with 6 digit boxes & countdown
    expect(await screen.findByTestId('auth-otp-step')).toBeTruthy();
    expect(screen.getByTestId('otp-digit-box-0')).toBeTruthy();
    expect(screen.getByTestId('otp-digit-box-5')).toBeTruthy();
    expect(screen.getByTestId('otp-expiry-text')).toBeTruthy();

    // Enter 6-digit OTP and verify
    await fireEvent.changeText(screen.getByTestId('input-otp-code'), '654321');
    await fireEvent.press(screen.getByTestId('btn-verify-otp'));

    await waitFor(() => {
      expect(onOpenWizard).toHaveBeenCalledTimes(1);
    });

    const verifyCall = global.fetch.mock.calls.find(([u]) =>
      u.includes('/api/v1/auth/register/verify-otp')
    );
    expect(verifyCall).toBeTruthy();
    expect(JSON.parse(verifyCall[1].body)).toEqual({
      email: 'a.nguyen@gmail.com',
      otpCode: '654321',
    });
  });

  test('renders Google Sign-In button and exchanges Google ID Token via POST /api/v1/auth/google', async () => {
    const fakeIdToken = 'eyJhbGciOiJSUzI1NiIsImtpZCI6ImtleTEifQ.eyJzdWIiOiIxMjM0NTY3ODkwIn0.sig';
    Google.useIdTokenAuthRequest.mockReturnValue([
      {},
      { type: 'success', params: { id_token: fakeIdToken } },
      jest.fn(),
    ]);

    global.fetch.mockImplementation(async (url, init) => {
      if (url.includes('/api/v1/auth/google') && init?.method === 'POST') {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              success: true,
              token: 'jwt-google-user',
              refreshToken: 'ref-google-user',
              username: 'googleuser',
              fullName: 'Google User',
              email: 'googleuser@gmail.com',
              authProvider: 'GOOGLE',
              emailVerified: true,
            }),
        };
      }
      return { ok: true, status: 200, text: async () => JSON.stringify([]) };
    });

    await renderAuth();

    expect(screen.getByTestId('btn-google-signin')).toBeTruthy();

    await waitFor(() => {
      const googleCall = global.fetch.mock.calls.find(([u]) =>
        u.includes('/api/v1/auth/google')
      );
      expect(googleCall).toBeTruthy();
      expect(JSON.parse(googleCall[1].body)).toEqual({ idToken: fakeIdToken });
    });
  });
});
