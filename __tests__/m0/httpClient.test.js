import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiConfig, API_ENDPOINTS } from '../../src/config/api';
import {
  httpClient,
  ApiError,
  AUTH_TOKEN_STORAGE_KEY,
} from '../../src/services/httpClient';

describe('Module 0: httpClient (JWT, Timeout, Error Handling, Multipart)', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    ApiConfig.resetDefaults();
    httpClient.setOnUnauthorized(null);
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('injects Authorization Bearer token automatically when stored', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-secret-token-123');
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ status: 'ok' }),
    });

    const data = await httpClient.get(API_ENDPOINTS.FOODS);
    expect(data).toEqual({ status: 'ok' });

    const [calledUrl, calledInit] = global.fetch.mock.calls[0];
    expect(calledUrl).toBe(`${ApiConfig.getBaseUrl()}${API_ENDPOINTS.FOODS}`);
    expect(calledInit.method).toBe('GET');
    expect(calledInit.headers.Authorization).toBe('Bearer jwt-secret-token-123');
  });

  test('skips Authorization header when auth: false', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-secret-token-123');
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ token: 'new-jwt' }),
    });

    await httpClient.post(
      API_ENDPOINTS.AUTH_LOGIN,
      { username: 'u1', password: 'pw' },
      { auth: false }
    );

    const [, calledInit] = global.fetch.mock.calls[0];
    expect(calledInit.headers.Authorization).toBeUndefined();
    expect(calledInit.headers['Content-Type']).toBe('application/json');
    expect(calledInit.body).toBe(JSON.stringify({ username: 'u1', password: 'pw' }));
  });

  test('triggers unauthorized hook and throws structured ApiError on HTTP 401', async () => {
    const onUnauthorized = jest.fn();
    httpClient.setOnUnauthorized(onUnauthorized);

    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      text: async () => JSON.stringify({ message: 'Token expired' }),
    });

    await expect(httpClient.get(API_ENDPOINTS.MEAL_LOGS)).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
      code: 'HTTP_401',
      message: 'Token expired',
      isNetworkError: false,
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  test('maps AbortError to TIMEOUT ApiError', async () => {
    const abortErr = new Error('Aborted');
    abortErr.name = 'AbortError';
    global.fetch.mockRejectedValueOnce(abortErr);

    await expect(
      httpClient.get(API_ENDPOINTS.FOODS, { timeoutMs: 5000 })
    ).rejects.toMatchObject({
      code: 'TIMEOUT',
      isNetworkError: true,
    });
  });

  test('maps network failure to NETWORK_ERROR ApiError', async () => {
    global.fetch.mockRejectedValueOnce(new TypeError('Network request failed'));

    await expect(httpClient.get(API_ENDPOINTS.FOODS)).rejects.toBeInstanceOf(ApiError);
    global.fetch.mockRejectedValueOnce(new TypeError('Network request failed'));
    await expect(httpClient.get(API_ENDPOINTS.FOODS)).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
      isNetworkError: true,
    });
  });

  test('uploadFormData omits Content-Type header so runtime sets multipart boundary', async () => {
    const fakeFormData = { _parts: [['image', { uri: 'file://test.jpg' }]] };
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ status: 'SUCCESS', items: [] }),
    });

    const result = await httpClient.uploadFormData(
      API_ENDPOINTS.VISION_SEGMENT,
      fakeFormData,
      { useAiBase: true }
    );

    expect(result).toEqual({ status: 'SUCCESS', items: [] });
    const [, calledInit] = global.fetch.mock.calls[0];
    expect(calledInit.method).toBe('POST');
    expect(calledInit.headers['Content-Type']).toBeUndefined();
    expect(calledInit.body).toBe(fakeFormData);
  });
});
