import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ApiConfig,
  API_ENDPOINTS,
  DEFAULT_HOST,
  DEFAULT_GATEWAY_PORT,
  STORAGE_KEYS,
} from '../../src/config/api';

describe('Module 0: ApiConfig & Gateway URL Resolution', () => {
  beforeEach(async () => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    ApiConfig.resetDefaults();
  });

  test('defaults to unified API Gateway URL on port 8080 for both Backend & AI', () => {
    expect(ApiConfig.getBaseUrl()).toBe(`http://${DEFAULT_HOST}:${DEFAULT_GATEWAY_PORT}`);
    expect(ApiConfig.getAiServiceUrl()).toBe(`http://${DEFAULT_HOST}:${DEFAULT_GATEWAY_PORT}`);
  });

  test('persists and reloads custom LAN host and port via AsyncStorage', async () => {
    await ApiConfig.saveConfig({ ip: '192.168.1.55', port: 9090 });
    ApiConfig.resetDefaults();

    const loaded = await ApiConfig.loadConfig();
    expect(loaded.serverIp).toBe('192.168.1.55');
    expect(loaded.serverPort).toBe(9090);
    expect(ApiConfig.getBaseUrl()).toBe('http://192.168.1.55:9090');
    expect(ApiConfig.getAiServiceUrl()).toBe('http://192.168.1.55:9090');
  });

  test('auto-detects HTTPS for cloud domains (Railway, Render, .com)', async () => {
    await ApiConfig.saveConfig({ ip: 'nutrilens-gateway.up.railway.app/' });
    expect(ApiConfig.getBaseUrl()).toBe('https://nutrilens-gateway.up.railway.app');
    expect(ApiConfig.getAiServiceUrl()).toBe('https://nutrilens-gateway.up.railway.app');
  });

  test('preserves explicit http/https schemes and strips trailing slashes', async () => {
    await ApiConfig.saveConfig({ ip: 'https://api.nutrilens.vn///' });
    expect(ApiConfig.getBaseUrl()).toBe('https://api.nutrilens.vn');
  });

  test('does not duplicate port when host already includes one', async () => {
    await ApiConfig.saveConfig({ ip: '192.168.1.10:8088', port: 8080 });
    expect(ApiConfig.getBaseUrl()).toBe('http://192.168.1.10:8088');
  });

  test('supports overriding AI service URL independently of API Gateway', async () => {
    await ApiConfig.saveConfig({
      ip: '192.168.1.10',
      port: 8080,
      aiCustomUrl: '192.168.1.10:8000',
    });
    expect(ApiConfig.getBaseUrl()).toBe('http://192.168.1.10:8080');
    expect(ApiConfig.getAiServiceUrl()).toBe('http://192.168.1.10:8000');

    await ApiConfig.saveConfig({ aiCustomUrl: 'ai-nutrilens.onrender.com/' });
    expect(ApiConfig.getAiServiceUrl()).toBe('https://ai-nutrilens.onrender.com');
  });

  test('buildUrl appends encoded query params and omits empty values', () => {
    const url = ApiConfig.buildUrl(API_ENDPOINTS.MEAL_LOGS, {
      username: 'bao phan',
      date: '2026-11-28',
      mealType: '',
      unused: null,
    });

    expect(url).toBe(
      `http://${DEFAULT_HOST}:${DEFAULT_GATEWAY_PORT}/api/v1/nutrition/meal-logs?username=bao%20phan&date=2026-11-28`
    );
  });

  test('rejects invalid ports and falls back to default 8080', async () => {
    await ApiConfig.saveConfig({ port: -1 });
    expect(ApiConfig.serverPort).toBe(DEFAULT_GATEWAY_PORT);

    await AsyncStorage.setItem(STORAGE_KEYS.SERVER_PORT, '99999');
    await ApiConfig.loadConfig();
    expect(ApiConfig.serverPort).toBe(DEFAULT_GATEWAY_PORT);
  });
});
