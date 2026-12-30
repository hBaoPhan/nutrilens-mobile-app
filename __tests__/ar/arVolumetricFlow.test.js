import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import {
  isNativeArAvailable,
  supportsLidarDepth,
} from '../../modules/nutrilens-ar/src';
import {
  visionService,
  normalizeSegmentationResponse,
} from '../../src/services/visionService';
import { ApiConfig } from '../../src/config/api';
import { ScanReticle } from '../../src/components/scanner/ScanReticle';
import { ScanResultSheet } from '../../src/components/scanner/ScanResultSheet';

describe('AR Volumetric Scanning Flow (iOS ARKit + Depth Anything V2 + Fallback)', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    ApiConfig.resetDefaults();
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('NutriLensAr JS bridge degrades safely in Expo Go / Jest environment', () => {
    expect(isNativeArAvailable()).toBe(false);
    expect(supportsLidarDepth()).toBe(false);
  });

  test('visionService.segmentImage attaches depth_map & ar_metadata and parses 3D metrics', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({
          status: 'SUCCESS',
          items: [
            {
              foodCode: 'PHO_BO',
              confidence: 0.96,
              estimatedVolumeCm3: 512.4,
              footprintAreaCm2: 182.6,
              estimatedHeightCm: 4.8,
              estimationSource: 'AR_LIDAR_DEPTH',
              measurementConfidence: 0.93,
              boundingBox: [120, 80, 480, 420],
            },
          ],
          arMeasurementSummary: {
            primarySource: 'AR_LIDAR_DEPTH',
            usedDepthMap: true,
            usedDepthAnythingV2: false,
            hasTablePlane: true,
            distanceToCenterCm: 38.2,
          },
        }),
    });

    const arCapture = {
      depthMapUri: 'file:///tmp/nutrilens_ar_depth_123.png',
      arMetadata: {
        mode: 'AR_LIDAR_DEPTH',
        intrinsics: { fx: 1400, fy: 1400, cx: 960, cy: 720, width: 1920, height: 1440 },
        tablePlane: { normal: [0, -0.7, -0.714], distanceMeters: 0.38 },
        depthScaleMeters: 0.001,
      },
    };

    const result = await visionService.segmentImage('file:///tmp/nutrilens_ar_rgb_123.jpg', arCapture);

    expect(global.fetch).toHaveBeenCalledTimes(1);
    const [, fetchOptions] = global.fetch.mock.calls[0];
    expect(fetchOptions.body).toBeInstanceOf(FormData);

    // Inspect appended multipart entries (works across Node FormData & RN FormData polyfill)
    const fieldNames =
      typeof fetchOptions.body.keys === 'function'
        ? Array.from(fetchOptions.body.keys())
        : (fetchOptions.body._parts || []).map(([k]) => k);
    expect(fieldNames).toContain('image');
    expect(fieldNames).toContain('depth_map');
    expect(fieldNames).toContain('ar_metadata');

    expect(result.isSimulatedFallback).toBe(false);
    expect(result.items[0]).toMatchObject({
      foodCode: 'PHO_BO',
      estimatedVolumeCm3: 512.4,
      footprintAreaCm2: 182.6,
      estimatedHeightCm: 4.8,
      estimationSource: 'AR_LIDAR_DEPTH',
      measurementConfidence: 0.93,
    });
    expect(result.arMeasurementSummary.primarySource).toBe('AR_LIDAR_DEPTH');
  });

  test('normalizeSegmentationResponse preserves Depth Anything V2 tier metadata', () => {
    const normalized = normalizeSegmentationResponse({
      status: 'SUCCESS',
      items: [
        {
          foodCode: 'COM_TAM',
          confidence: 0.91,
          estimatedVolumeCm3: 345.2,
          footprintAreaCm2: 148.0,
          estimatedHeightCm: 3.6,
          estimationSource: 'AR_PLANE_DEPTH_ANYTHING',
        },
      ],
      arMeasurementSummary: {
        primarySource: 'AR_PLANE_DEPTH_ANYTHING',
        usedDepthMap: false,
        usedDepthAnythingV2: true,
        hasTablePlane: true,
      },
    });

    expect(normalized.items[0].estimationSource).toBe('AR_PLANE_DEPTH_ANYTHING');
    expect(normalized.arMeasurementSummary.usedDepthAnythingV2).toBe(true);
  });

  test('ScanReticle displays live AR telemetry chips when AR mode is active', async () => {
    await render(
      <ScanReticle
        statusMessage="Đã khóa mặt bàn 3D"
        arTelemetry={{
          active: true,
          planeDetected: true,
          distanceCm: 36,
          tiltDeg: 55,
          hasLidarDepth: true,
        }}
      />
    );

    expect(screen.getByTestId('ar-telemetry-bar')).toBeTruthy();
    expect(screen.getByText('LiDAR 3D')).toBeTruthy();
    expect(screen.getByText('36 cm')).toBeTruthy();
    expect(screen.getByText('Góc 55°')).toBeTruthy();
  });

  test('ScanResultSheet displays AR measurement source badge and 3D dimensions', async () => {
    const analysis = {
      totalCaloriesKcal: 480,
      totalEstimatedWeightGrams: 460,
      totalEffectiveVolumeCm3: 512,
      totalProteinGrams: 28,
      totalCarbGrams: 62,
      totalFatGrams: 12,
      components: [
        {
          foodCode: 'PHO_BO',
          displayName: 'Phở Bò Tái',
          emoji: '🍜',
          caloriesKcal: 480,
          estimatedWeightGrams: 460,
          effectiveVolumeCm3: 512,
          proteinGrams: 28,
          carbGrams: 62,
          fatGrams: 12,
        },
      ],
    };

    await render(
      <ScanResultSheet
        analysisResult={analysis}
        avgConfidence={0.96}
        arMeasurementSummary={{ primarySource: 'AR_PLANE_DEPTH_ANYTHING' }}
        measurementByCode={{
          PHO_BO: {
            footprintAreaCm2: 182.6,
            estimatedHeightCm: 4.8,
            estimationSource: 'AR_PLANE_DEPTH_ANYTHING',
          },
        }}
        onSaveMeal={jest.fn()}
        onCancel={jest.fn()}
      />
    );

    expect(screen.getByTestId('scan-ar-source-badge')).toBeTruthy();
    expect(screen.getByText('AR Depth AI')).toBeTruthy();
    expect(screen.getByText('Diện tích 183 cm² • Cao ~4.8 cm')).toBeTruthy();
  });

  test('ScanResultSheet handles external Gemini Vision dish, allergenTags warning & Deep AI rescan', async () => {
    const onSaveMeal = jest.fn();
    const onDeepAiRescan = jest.fn();

    const externalAnalysis = {
      totalCaloriesKcal: 480,
      totalEstimatedWeightGrams: 400,
      totalEffectiveVolumeCm3: 420,
      totalProteinGrams: 28,
      totalCarbGrams: 55,
      totalFatGrams: 14,
      components: [
        {
          foodCode: 'CUSTOM_BUN_RIEU_CUA',
          displayName: 'Bún Riêu Cua',
          emoji: '✨',
          caloriesKcal: 480,
          estimatedWeightGrams: 400,
          effectiveVolumeCm3: 420,
          proteinGrams: 28,
          carbGrams: 55,
          fatGrams: 14,
          recognitionSource: 'GEMINI_EXTERNAL',
          externalDish: true,
        },
      ],
    };

    const { rerender } = await render(
      <ScanResultSheet
        analysisResult={externalAnalysis}
        avgConfidence={0.91}
        recognitionEngine="GEMINI_VISION_FALLBACK"
        aiClinicalSignals={{ allergenTags: ['SEAFOOD'], conditionRisks: ['GOUT'] }}
        allergies="SEAFOOD"
        healthConditions="GOUT"
        onSaveMeal={onSaveMeal}
        onCancel={jest.fn()}
      />
    );

    expect(screen.getByTestId('scan-recognition-badge')).toBeTruthy();
    expect(screen.getByText('✨ AI Vision • Ước lượng')).toBeTruthy();
    expect(screen.getByTestId('scan-clinical-warning-banner')).toBeTruthy();

    const alertSpy = jest.spyOn(require('react-native').Alert, 'alert').mockImplementation(() => {});

    await fireEvent.press(screen.getByTestId('scan-btn-save'));
    expect(onSaveMeal).not.toHaveBeenCalled();
    expect(alertSpy).toHaveBeenCalledTimes(1);
    const confirmBtn = alertSpy.mock.calls[0][2].find((b) => b.style === 'destructive');
    confirmBtn.onPress();

    expect(onSaveMeal).toHaveBeenCalledTimes(1);
    expect(onSaveMeal.mock.calls[0][0].items[0]).toMatchObject({
      foodCode: 'CUSTOM_BUN_RIEU_CUA',
      recognitionSource: 'GEMINI_EXTERNAL',
      aiEstimated: true,
    });
    alertSpy.mockRestore();

    // When scanned by YOLO, Deep AI rescan button appears and triggers callback
    await rerender(
      <ScanResultSheet
        analysisResult={{
          ...externalAnalysis,
          components: [
            {
              ...externalAnalysis.components[0],
              foodCode: 'PHO_BO',
              displayName: 'Phở Bò',
              recognitionSource: 'YOLO_CATALOG',
              externalDish: false,
            },
          ],
        }}
        recognitionEngine="YOLO26"
        onDeepAiRescan={onDeepAiRescan}
        onSaveMeal={jest.fn()}
        onCancel={jest.fn()}
      />
    );

    await fireEvent.press(screen.getByTestId('scan-btn-deep-ai'));
    expect(onDeepAiRescan).toHaveBeenCalledTimes(1);
  });

  test('exposes Android ARCore native module config, EAS APK build profiles, and ARCore reticle label', async () => {
    const moduleConfig = require('../../modules/nutrilens-ar/expo-module.config.json');
    expect(moduleConfig.platforms).toEqual(expect.arrayContaining(['apple', 'android']));
    expect(moduleConfig.android.modules).toContain('com.nutrilens.ar.NutriLensArModule');

    const appConfig = require('../../app.json');
    expect(appConfig.expo.plugins).toContain('./plugins/withNutriLensAndroidAr');

    const easConfig = require('../../eas.json');
    expect(easConfig.build.development.android.buildType).toBe('apk');
    expect(easConfig.build.preview.android.buildType).toBe('apk');

    await render(
      <ScanReticle
        statusMessage="Đã khóa mặt bàn 3D"
        arTelemetry={{
          active: true,
          planeDetected: true,
          distanceCm: 38,
          tiltDeg: 55,
          hasLidarDepth: true,
          mode: 'AR_CORE_DEPTH',
        }}
      />
    );
    expect(screen.getByText('ARCore Depth 3D')).toBeTruthy();
  });
});
