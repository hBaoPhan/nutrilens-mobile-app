import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService, USER_STORAGE_KEY, validateProfilePayload } from '../../src/services/authService';
import { AUTH_TOKEN_STORAGE_KEY } from '../../src/services/httpClient';
import { ApiConfig } from '../../src/config/api';

describe('Module 1: authService (JWT Auth, Profile Update, Ping)', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    ApiConfig.resetDefaults();
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('login persists JWT token and user payload in AsyncStorage', async () => {
    const mockUser = {
      token: 'jwt-abc-123',
      username: 'baophan',
      fullName: 'Bảo Phan',
      healthConditions: 'GOUT',
      allergies: 'SEAFOOD',
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify(mockUser),
    });

    const result = await authService.login('baophan', 'secret123');
    expect(result.username).toBe('baophan');
    expect(await AsyncStorage.getItem(AUTH_TOKEN_STORAGE_KEY)).toBe('jwt-abc-123');
    expect(JSON.parse(await AsyncStorage.getItem(USER_STORAGE_KEY)).healthConditions).toBe('GOUT');
  });

  test('register validates short username/password and invalid email before calling network', async () => {
    await expect(
      authService.register({ username: 'ab', password: 'password123' })
    ).rejects.toThrow('Tên đăng nhập phải có ít nhất 3 ký tự');

    await expect(
      authService.register({ username: 'validuser', password: '123' })
    ).rejects.toThrow('Mật khẩu phải có ít nhất 6 ký tự');

    await expect(
      authService.register({ username: 'validuser', password: 'password123', email: 'bad-email' })
    ).rejects.toThrow('Địa chỉ email không hợp lệ');

    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('updateProfile enforces DTO bounds and sends healthConditions & allergies with Bearer token', async () => {
    expect(validateProfilePayload({ weightKg: 10, heightCm: 170, dailyCalorieGoal: 2000, age: 25 }))
      .toContain('Cân nặng');
    expect(validateProfilePayload({ weightKg: 65, heightCm: 170, dailyCalorieGoal: 400, age: 25 }))
      .toContain('Mục tiêu calo');

    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-valid');
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({
          username: 'baophan',
          weightKg: 70,
          heightCm: 175,
          dailyCalorieGoal: 2200,
          healthConditions: 'DIABETES,HYPERTENSION',
          allergies: 'EGG',
        }),
    });

    const updated = await authService.updateProfile('baophan', {
      weightKg: 70,
      heightCm: 175,
      dailyCalorieGoal: 2200,
      gender: 'MALE',
      age: 26,
      activityLevel: 'MODERATE',
      fitnessGoal: 'MAINTAIN',
      healthConditions: 'diabetes, HYPERTENSION',
      allergies: 'egg',
    });

    expect(updated.healthConditions).toBe('DIABETES,HYPERTENSION');
    expect(updated.allergies).toBe('EGG');

    const [url, init] = global.fetch.mock.calls[0];
    expect(url).toContain('/api/v1/auth/profile?username=baophan');
    expect(init.method).toBe('PUT');
    expect(init.headers.Authorization).toBe('Bearer jwt-valid');
    expect(JSON.parse(init.body)).toMatchObject({
      weightKg: 70,
      heightCm: 175,
      dailyCalorieGoal: 2200,
      healthConditions: 'DIABETES,HYPERTENSION',
      allergies: 'EGG',
    });
  });

  test('pingServer reports latency & food count on success and error on failure', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify([{ id: 1 }, { id: 2 }]),
    });

    const okRes = await authService.pingServer();
    expect(okRes.ok).toBe(true);
    expect(okRes.count).toBe(2);

    global.fetch.mockRejectedValueOnce(new Error('Connection refused'));
    const failRes = await authService.pingServer();
    expect(failRes.ok).toBe(false);
  });

  test('logout clears both JWT token and cached user data', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-temp');
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify({ username: 'u1' }));

    await authService.logout();
    expect(await AsyncStorage.getItem(AUTH_TOKEN_STORAGE_KEY)).toBeNull();
    expect(await AsyncStorage.getItem(USER_STORAGE_KEY)).toBeNull();
  });
});
