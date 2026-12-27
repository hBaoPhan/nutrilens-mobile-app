import React from 'react';
import { AppState, Text, TouchableOpacity, View } from 'react-native';
import { render, screen, fireEvent, act } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider } from '../../src/context/AuthContext';
import {
  NutritionProvider,
  useNutrition,
  DASHBOARD_AUTO_REFRESH_MS,
} from '../../src/context/NutritionContext';
import { nutritionService } from '../../src/services/nutritionService';
import { httpClient } from '../../src/services/httpClient';
import { WaterIntakeCard } from '../../src/components/dashboard/WaterIntakeCard';
import { API_ENDPOINTS } from '../../src/config/api';
import { AUTH_TOKEN_STORAGE_KEY } from '../../src/services/httpClient';
import { USER_STORAGE_KEY } from '../../src/services/authService';
import { useAuth } from '../../src/context/AuthContext';

function NutritionTestHarness() {
  const { isAuthenticated } = useAuth();
  const { recommendation, refreshRecommendation, refreshDashboardAll } = useNutrition();
  return (
    <View>
      <Text testID="auth-flag">{isAuthenticated ? 'AUTH' : 'GUEST'}</Text>
      <Text testID="rec-dish">{recommendation?.recommendedDish || 'NONE'}</Text>
      <TouchableOpacity
        testID="btn-refresh-rec"
        onPress={() => refreshRecommendation({ forceRefresh: true })}
      >
        <Text>Refresh Rec</Text>
      </TouchableOpacity>
      <TouchableOpacity
        testID="btn-refresh-all"
        onPress={() => refreshDashboardAll({ forceRefresh: true })}
      >
        <Text>Refresh All</Text>
      </TouchableOpacity>
    </View>
  );
}

describe('U2: 5-Min Auto-Refresh, AppState Resume, Resilient Recommendation & Water Alignment', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.restoreAllMocks();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({}),
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('fetchRecommendation configures 25000ms timeout for Gemini RAG latency', async () => {
    const getSpy = jest
      .spyOn(httpClient, 'get')
      .mockResolvedValueOnce({ recommendedDish: 'Phở bò', aiAdvice: 'Tốt' });

    const result = await nutritionService.fetchRecommendation('baoph');

    expect(getSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.RECOMMENDATIONS_NEXT_MEAL,
      expect.objectContaining({
        auth: true,
        timeoutMs: 25000,
        query: { username: 'baoph' },
      })
    );
    expect(result.recommendedDish).toBe('Phở bò');
  });

  test('retains previous valid recommendation when subsequent refresh fails or returns empty', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-u2');
    await AsyncStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ username: 'baoph', fullName: 'Bao', dailyCalorieGoal: 2000 })
    );

    jest.spyOn(nutritionService, 'fetchFoods').mockResolvedValue([]);
    jest.spyOn(nutritionService, 'fetchTips').mockResolvedValue([]);
    jest.spyOn(nutritionService, 'fetchMealLogs').mockResolvedValue([]);
    const recSpy = jest
      .spyOn(nutritionService, 'fetchRecommendation')
      .mockResolvedValueOnce({
        recommendedDish: 'Bún bò Huế',
        aiAdvice: 'Giàu protein sau buổi tập',
      })
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({});

    await render(
      <AuthProvider>
        <NutritionProvider>
          <NutritionTestHarness />
        </NutritionProvider>
      </AuthProvider>
    );

    expect(await screen.findByText('Bún bò Huế')).toBeTruthy();

    // Second fetch returns null — previous valid dish must be retained
    await fireEvent.press(screen.getByTestId('btn-refresh-rec'));
    expect(screen.getByTestId('rec-dish').props.children).toBe('Bún bò Huế');

    // Third fetch returns empty object — previous valid dish must still be retained
    await fireEvent.press(screen.getByTestId('btn-refresh-rec'));
    expect(screen.getByTestId('rec-dish').props.children).toBe('Bún bò Huế');
    expect(recSpy.mock.calls.length).toBeGreaterThanOrEqual(3);
  });

  test('triggers 5-minute periodic refresh and AppState foreground resume sync', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-u2-timer');
    await AsyncStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ username: 'baoph', fullName: 'Bao', dailyCalorieGoal: 2000 })
    );
    jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });

    let appStateHandler = null;
    const removeSpy = jest.fn();
    jest.spyOn(AppState, 'addEventListener').mockImplementation((event, cb) => {
      if (event === 'change') appStateHandler = cb;
      return { remove: removeSpy };
    });

    jest.spyOn(nutritionService, 'fetchFoods').mockResolvedValue([]);
    jest.spyOn(nutritionService, 'fetchTips').mockResolvedValue([]);
    const logsSpy = jest.spyOn(nutritionService, 'fetchMealLogs').mockResolvedValue([]);
    jest.spyOn(nutritionService, 'fetchRecommendation').mockResolvedValue({
      recommendedDish: 'Cơm tấm',
      aiAdvice: 'Đủ năng lượng',
    });

    const { unmount } = await render(
      <AuthProvider>
        <NutritionProvider>
          <NutritionTestHarness />
        </NutritionProvider>
      </AuthProvider>
    );

    // Flush AuthProvider hydration and wait until authenticated
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(screen.getByTestId('auth-flag').props.children).toBe('AUTH');
    const initialCalls = logsSpy.mock.calls.length;
    expect(initialCalls).toBeGreaterThanOrEqual(1);

    // Advance 5 minutes -> periodic interval triggers dashboard sync
    await act(async () => {
      jest.advanceTimersByTime(DASHBOARD_AUTO_REFRESH_MS);
    });
    expect(logsSpy.mock.calls.length).toBeGreaterThan(initialCalls);

    // Advance another 5 minutes via Date.now and simulate AppState returning to active
    const callsBeforeResume = logsSpy.mock.calls.length;
    const futureNow = Date.now() + DASHBOARD_AUTO_REFRESH_MS + 1000;
    const nowSpy = jest.spyOn(Date, 'now').mockReturnValue(futureNow);

    expect(typeof appStateHandler).toBe('function');
    await act(async () => {
      appStateHandler('active');
    });
    expect(logsSpy.mock.calls.length).toBeGreaterThan(callsBeforeResume);

    nowSpy.mockRestore();
    await unmount();
    expect(removeSpy).toHaveBeenCalled();
  });

  test('WaterIntakeCard aligns title/amount on top row and full-width subtitle below', async () => {
    const onAdd = jest.fn();
    const onReset = jest.fn();

    await render(
      <WaterIntakeCard
        waterMl={750}
        waterGoalMl={2300}
        onAddWater={onAdd}
        onResetWater={onReset}
      />
    );

    expect(screen.getByText('Lượng Nước Hôm Nay')).toBeTruthy();
    expect(screen.getByTestId('water-amount-text').props.children.join('')).toContain('750');
    expect(screen.getByTestId('water-subtitle-text').props.children.join('')).toContain(
      '33% mục tiêu'
    );

    await fireEvent.press(screen.getByTestId('btn-water-add-250'));
    await fireEvent.press(screen.getByTestId('btn-water-add-500'));
    await fireEvent.press(screen.getByTestId('btn-water-reset'));

    expect(onAdd).toHaveBeenCalledWith(250);
    expect(onAdd).toHaveBeenCalledWith(500);
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  test('does not fire guest recommendation call and falls back cleanly when backend returns null on initial load', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-fallback');
    await AsyncStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({
        username: 'admin',
        fullName: 'Admin',
        dailyCalorieGoal: 1872,
        fitnessGoal: 'LOSE_WEIGHT',
        allergies: 'SEAFOOD',
      })
    );

    jest.spyOn(nutritionService, 'fetchFoods').mockResolvedValue([]);
    jest.spyOn(nutritionService, 'fetchTips').mockResolvedValue([]);
    jest.spyOn(nutritionService, 'fetchMealLogs').mockResolvedValue([]);
    const recSpy = jest
      .spyOn(nutritionService, 'fetchRecommendation')
      .mockResolvedValue(null);

    await render(
      <AuthProvider>
        <NutritionProvider>
          <NutritionTestHarness />
        </NutritionProvider>
      </AuthProvider>
    );

    expect(await screen.findByText('AUTH')).toBeTruthy();
    // Should never call fetchRecommendation(null) in guest pre-hydration phase
    expect(recSpy).not.toHaveBeenCalledWith(null);
    expect(recSpy).toHaveBeenCalledWith('admin');
    // Falls back to a safe local clinical recommendation instead of staying NONE
    const dishText = screen.getByTestId('rec-dish').props.children;
    expect(dishText).not.toBe('NONE');
    expect(String(dishText).toLowerCase()).not.toContain('tôm');
  });
});
