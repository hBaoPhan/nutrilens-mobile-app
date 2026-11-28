import AsyncStorage from '@react-native-async-storage/async-storage';
import { waterService } from '../../src/services/waterService';
import { AUTH_TOKEN_STORAGE_KEY } from '../../src/services/httpClient';

describe('Module 3: waterService (Local Cache & Backend Water Logs Sync)', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('caches and clamps daily water ml per user account', async () => {
    await waterService.setCachedWaterMl('alice', 750, '2026-11-28');
    await waterService.setCachedWaterMl('bob', 1500, '2026-11-28');

    expect(await waterService.getCachedWaterMl('alice', '2026-11-28')).toBe(750);
    expect(await waterService.getCachedWaterMl('bob', '2026-11-28')).toBe(1500);

    await waterService.setCachedWaterMl('alice', 99999, '2026-11-28');
    expect(await waterService.getCachedWaterMl('alice', '2026-11-28')).toBe(10000);
  });

  test('calls GET /water-logs/today, POST /water-logs/add, and DELETE /water-logs/today with JWT', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-water');

    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ amountMl: 500, goalMl: 2300 }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ amountMl: 750, goalMl: 2300 }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 204,
        text: async () => '',
      });

    const today = await waterService.fetchTodayWater(2300);
    expect(today).toEqual({ amountMl: 500, goalMl: 2300 });

    const added = await waterService.addWater(250, 2300, '2026-11-28');
    expect(added).toEqual({ amountMl: 750, goalMl: 2300 });

    const reset = await waterService.resetTodayWater(2300);
    expect(reset).toEqual({ amountMl: 0, goalMl: 2300 });

    expect(global.fetch.mock.calls[0][0]).toContain('/api/v1/water-logs/today?goalMl=2300');
    expect(global.fetch.mock.calls[1][0]).toContain('/api/v1/water-logs/add');
    expect(global.fetch.mock.calls[2][1].method).toBe('DELETE');
  });
});
