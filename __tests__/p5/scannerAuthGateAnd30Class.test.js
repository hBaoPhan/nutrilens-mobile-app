import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from '../../App';
import { normalizeSegmentationResponse, visionService } from '../../src/services/visionService';
import { nutritionService } from '../../src/services/nutritionService';
import { ScannerScreen } from '../../src/screens/ScannerScreen';
import { appStyles } from '../../src/styles/app.styles';
import { scannerStyles } from '../../src/styles/scanner.styles';
import { AuthProvider } from '../../src/context/AuthContext';
import { NutritionProvider } from '../../src/context/NutritionContext';
import { ScanResultSheet } from '../../src/components/scanner/ScanResultSheet';
import { AUTH_TOKEN_STORAGE_KEY } from '../../src/services/httpClient';
import { USER_STORAGE_KEY } from '../../src/services/authService';

describe('P5: Scanner Auth Gate & 30-Class Vision / Allergy Integration', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    AsyncStorage.__resetMockStorage();
    jest.clearAllMocks();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify([]),
    });
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('blocks guest from opening Scanner, prompts login modal, and redirects to Profile login', async () => {
    await render(<App />);

    await fireEvent.press(screen.getByTestId('nav-fab-scanner'));
    expect(await screen.findByTestId('scanner-auth-gate-modal')).toBeTruthy();
    expect(screen.queryByTestId('scanner-screen-root')).toBeNull();

    await fireEvent.press(screen.getByTestId('scanner-gate-btn-login'));
    expect(await screen.findByTestId('btn-submit-login')).toBeTruthy();
  });

  test('allows authenticated user to open shutter-only Scanner screen directly', async () => {
    await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, 'jwt-scan');
    await AsyncStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ token: 'jwt-scan', username: 'scanner_user', dailyCalorieGoal: 2000 })
    );

    await render(<App />);

    // Wait for authenticated session restore
    await screen.findByTestId('home-streak-flame');
    await fireEvent.press(screen.getByTestId('nav-fab-scanner'));

    expect(await screen.findByTestId('scanner-screen-root')).toBeTruthy();
    expect(screen.getByTestId('scanner-btn-shutter')).toBeTruthy();
  });

  test('normalizes new 30-class items (SUA_CHUA, WATERMELON, ORANGE) and alerts DAIRY allergy', async () => {
    const seg = normalizeSegmentationResponse({
      status: 'SUCCESS',
      items: [
        { foodCode: 'SUA_CHUA', confidence: 0.95 },
        { foodCode: 'WATERMELON', confidence: 0.91 },
        { foodCode: 'ORANGE', confidence: 0.89 },
      ],
    });

    expect(seg.totalComponentsDetected).toBe(3);
    expect(seg.items[0].name).toBe('Sữa Chua Tự Nhiên');
    expect(seg.items[1].name).toBe('Dưa Hấu Đỏ Tươi');

    await render(
      <ScanResultSheet
        analysisResult={{
          totalCaloriesKcal: 206,
          totalEstimatedWeightGrams: 500,
          totalEffectiveVolumeCm3: 517,
          totalProteinGrams: 6.3,
          totalCarbGrams: 41.4,
          totalFatGrams: 4.0,
          components: [
            {
              foodCode: 'SUA_CHUA',
              displayName: 'Sữa Chua Tự Nhiên',
              emoji: '🥛',
              caloriesKcal: 61,
              estimatedWeightGrams: 100,
              effectiveVolumeCm3: 97,
              proteinGrams: 3.5,
              carbGrams: 4.7,
              fatGrams: 3.3,
            },
          ],
        }}
        allergies="DAIRY"
        onSaveMeal={jest.fn()}
        onCancel={jest.fn()}
      />
    );

    expect(screen.getByTestId('scan-clinical-warning-banner')).toBeTruthy();
  });

  test('prevents duplicate AI scans when user rapidly taps shutter button multiple times', async () => {
    const segmentSpy = jest
      .spyOn(visionService, 'segmentImage')
      .mockImplementation(
        () =>
          new Promise((resolve) => {
            setTimeout(() => resolve({ status: 'SUCCESS', items: [] }), 15);
          })
      );
    const analyzeSpy = jest
      .spyOn(nutritionService, 'multiVolumetricAnalyze')
      .mockResolvedValue({
        totalCaloriesKcal: 250,
        totalEstimatedWeightGrams: 200,
        totalEffectiveVolumeCm3: 200,
        totalProteinGrams: 20,
        totalCarbGrams: 15,
        totalFatGrams: 8,
        components: [],
      });

    await render(
      <AuthProvider>
        <NutritionProvider>
          <ScannerScreen onClose={jest.fn()} onScanComplete={jest.fn()} />
        </NutritionProvider>
      </AuthProvider>
    );

    const shutterBtn = await screen.findByTestId('scanner-btn-shutter');

    // First tap triggers exactly one scan; subsequent rapid taps within cooldown are ignored
    for (let i = 0; i < 5; i += 1) {
      await fireEvent.press(shutterBtn);
    }

    expect(segmentSpy).toHaveBeenCalledTimes(1);

    segmentSpy.mockRestore();
    analyzeSpy.mockRestore();
  });

  test('scanner host and HUD overlay define explicit absolute fill coordinates (RN 0.88 safe)', () => {
    for (const styleObj of [
      appStyles.scannerFullScreenHost,
      scannerStyles.overlayContainer,
      scannerStyles.flashOverlay,
    ]) {
      expect(styleObj).toMatchObject({
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      });
    }
  });
});
