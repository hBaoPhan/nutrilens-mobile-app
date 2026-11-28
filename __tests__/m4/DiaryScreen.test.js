import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ConfigProvider } from '../../src/context/ConfigContext';
import { AuthProvider } from '../../src/context/AuthContext';
import { NutritionProvider } from '../../src/context/NutritionContext';
import { DiaryScreen } from '../../src/screens/DiaryScreen';
import { AUTH_TOKEN_STORAGE_KEY } from '../../src/services/httpClient';
import { USER_STORAGE_KEY } from '../../src/services/authService';

describe('Module 4: DiaryScreen, Calendar Modal & Meal Log Edit/Delete', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('renders guest prompt when unauthenticated and opens Calendar Picker modal', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify([]),
    });

    await render(
      <ConfigProvider>
        <AuthProvider>
          <NutritionProvider>
            <DiaryScreen onNavigateTab={jest.fn()} onOpenScanner={jest.fn()} />
          </NutritionProvider>
        </AuthProvider>
      </ConfigProvider>
    );

    expect(await screen.findByTestId('diary-guest-empty')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('btn-open-calendar'));
    expect(await screen.findByTestId('calendar-picker-modal')).toBeTruthy();

    const beforeTitle = screen.getByTestId('calendar-month-title').props.children;
    await fireEvent.press(screen.getByTestId('calendar-prev-month'));
    const afterTitle = screen.getByTestId('calendar-month-title').props.children;
    expect(afterTitle).not.toBe(beforeTitle);
  });

  test('lists daily meal logs and sends PUT update via MealLogEditModal', async () => {
    const todayIso = new Date().toISOString().split('T')[0];
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-diary');
    await AsyncStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({
        token: 'jwt-diary',
        username: 'baophan',
        dailyCalorieGoal: 2000,
      })
    );

    const sampleLogs = [
      {
        id: 101,
        mealType: 'LUNCH',
        loggedAt: `${todayIso}T12:15:00`,
        totalKcal: 520,
        totalProteinG: 32,
        totalCarbG: 58,
        totalFatG: 16,
        items: [
          {
            id: 1,
            foodCode: 'PHO_BO',
            foodName: 'Phở Bò Tái Nạm',
            emoji: '🍜',
            calculatedKcal: 520,
            estimatedWeightG: 450,
            effectiveVolumeCm3: 400,
            proteinG: 32,
            carbG: 58,
            fatG: 16,
          },
        ],
      },
    ];

    global.fetch.mockImplementation(async (url, init) => {
      if (url.includes('/meal-logs/101') && init?.method === 'PUT') {
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({ ...sampleLogs[0], mealType: 'DINNER', totalKcal: 780 }),
        };
      }
      if (url.includes('/meal-logs')) {
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify(sampleLogs),
        };
      }
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify([]),
      };
    });

    await render(
      <ConfigProvider>
        <AuthProvider>
          <NutritionProvider>
            <DiaryScreen onNavigateTab={jest.fn()} onOpenScanner={jest.fn()} />
          </NutritionProvider>
        </AuthProvider>
      </ConfigProvider>
    );

    const editBtn = await screen.findByTestId('btn-edit-log-101');
    await fireEvent.press(editBtn);

    expect(await screen.findByTestId('meal-edit-modal')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('edit-meal-type-DINNER'));
    await fireEvent.press(screen.getByTestId('edit-scale-150'));

    expect(screen.getByTestId('meal-edit-preview-kcal').props.children.join('')).toContain('780');

    await fireEvent.press(screen.getByTestId('btn-edit-save-meal'));

    const putCall = global.fetch.mock.calls.find(
      ([u, i]) => u.includes('/meal-logs/101') && i?.method === 'PUT'
    );
    expect(putCall).toBeTruthy();
    expect(JSON.parse(putCall[1].body)).toEqual({
      mealType: 'DINNER',
      portionScale: 1.5,
    });
  });
});
