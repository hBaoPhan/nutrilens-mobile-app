import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ApiConfig,
  API_ENDPOINTS,
  PRODUCTION_API_URL,
  STORAGE_KEYS,
} from '../../src/config/api';
import {
  FOODS_DATABASE,
  CANONICAL_MEAL_TYPES,
  CANONICAL_FITNESS_GOALS,
  findFoodByCode,
} from '../../src/constants/foodsData';

describe('P1: Production API Endpoint, Stale IP Migration & 30-Class Catalog', () => {
  beforeEach(() => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    delete process.env.EXPO_PUBLIC_API_URL;
    ApiConfig.resetDefaults();
  });

  test('migrates stale legacy LAN/localhost IPs automatically to https://api.nutrilen.app', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.SERVER_IP, '172.20.10.6');
    const loaded = await ApiConfig.loadConfig();

    expect(loaded.serverIp).toBe(PRODUCTION_API_URL);
    expect(ApiConfig.getBaseUrl()).toBe('https://api.nutrilen.app');
    expect(await AsyncStorage.getItem(STORAGE_KEYS.SERVER_IP)).toBe(PRODUCTION_API_URL);
  });

  test('honors EXPO_PUBLIC_API_URL override for local developer debugging', async () => {
    process.env.EXPO_PUBLIC_API_URL = 'http://192.168.1.99:8080/';
    ApiConfig.resetDefaults();
    const loaded = await ApiConfig.loadConfig();

    expect(loaded.serverIp).toBe('http://192.168.1.99:8080');
    expect(ApiConfig.getBaseUrl()).toBe('http://192.168.1.99:8080');
  });

  test('registers new auth endpoints (refresh, logout, account, change-password)', () => {
    expect(API_ENDPOINTS.AUTH_REFRESH).toBe('/api/v1/auth/refresh');
    expect(API_ENDPOINTS.AUTH_LOGOUT).toBe('/api/v1/auth/logout');
    expect(API_ENDPOINTS.AUTH_ACCOUNT).toBe('/api/v1/auth/account');
    expect(API_ENDPOINTS.AUTH_CHANGE_PASSWORD).toBe('/api/v1/auth/change-password');
  });

  test('includes all 6 newly added fruits & yogurt classes with accurate nutrition data', () => {
    const newCodes = ['ORANGE', 'BANANA', 'APPLE', 'COCONUT', 'SUA_CHUA', 'WATERMELON'];
    expect(FOODS_DATABASE).toHaveLength(30);
    newCodes.forEach((code) => {
      const item = findFoodByCode(code);
      expect(item).toBeTruthy();
      expect(item.foodType).toBe('ATOMIC_INGREDIENT');
    });
    expect(findFoodByCode('SUA_CHUA').kcal).toBe(61);
    expect(findFoodByCode('WATERMELON').kcal).toBe(75);
  });

  test('enforces canonical meal types and fitness goals (no SNACK or GAIN_MUSCLE)', () => {
    expect(CANONICAL_MEAL_TYPES).toEqual(['BREAKFAST', 'LUNCH', 'DINNER']);
    expect(CANONICAL_FITNESS_GOALS).toEqual(['LOSE_WEIGHT', 'MAINTAIN', 'GAIN_WEIGHT']);
  });
});
