import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  visionService,
  normalizeSegmentationResponse,
  normalizeUploadFileUri,
  resolveUploadFileMeta,
  buildMultipartFilePart,
} from '../../src/services/visionService';
import { ApiConfig, PRODUCTION_API_URL, STORAGE_KEYS } from '../../src/config/api';

describe('Module 5: visionService (YOLOv8-seg Gateway Upload & Normalization)', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    ApiConfig.resetDefaults();
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('normalizes YOLOv8 aliases and computes average confidence', () => {
    const res = normalizeSegmentationResponse({
      status: 'SUCCESS',
      items: [
        { foodCode: 'BEEF_PHO', confidence: 0.94, boundingBox: [10, 10, 300, 300] },
        { foodCode: 'BOILED_EGG', confidence: 0.88, boundingBox: [320, 40, 420, 140] },
      ],
    });

    expect(res.totalComponentsDetected).toBe(2);
    expect(res.avgConfidence).toBe(0.91);
    expect(res.items[0].foodCode).toBe('PHO_BO');
    expect(res.items[0].name).toContain('Phở Bò');
    expect(res.items[1].foodCode).toBe('BOILED_EGG');
  });

  test('uploads image to unified API Gateway /api/v1/vision/segment', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({
          status: 'SUCCESS',
          items: [{ foodCode: 'BROKEN_RICE', confidence: 0.96 }],
        }),
    });

    const result = await visionService.segmentImage('file://dish.jpg');
    expect(result.isSimulatedFallback).toBe(false);
    expect(result.items[0].foodCode).toBe('COM_TAM');
    expect(global.fetch.mock.calls[0][0]).toContain('/api/v1/vision/segment');
  });

  test('falls back cleanly to local simulated detection when AI service is unreachable', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network offline'));

    const result = await visionService.segmentImage('file://dish.jpg');
    expect(result.status).toBe('SUCCESS');
    expect(result.isSimulatedFallback).toBe(true);
    expect(result.items.length).toBeGreaterThan(0);
  });

  test('normalizes bare paths, strips query strings, and guards simulated_capture URI without network call', async () => {
    expect(normalizeUploadFileUri('/var/mobile/tmp/photo.jpg')).toBe('file:///var/mobile/tmp/photo.jpg');
    expect(resolveUploadFileMeta('/tmp/dish.heic?v=1')).toEqual({
      uri: 'file:///tmp/dish.heic?v=1',
      name: 'dish.jpg',
      type: 'image/jpeg',
    });

    const sim = await visionService.segmentImage('file://simulated_capture.jpg');
    expect(sim.isSimulatedFallback).toBe(true);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('retries transient FormData network failure once and succeeds on retry', async () => {
    global.fetch
      .mockRejectedValueOnce(new TypeError('Network request failed'))
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify({
            status: 'SUCCESS',
            items: [{ foodCode: 'PHO_BO', confidence: 0.91 }],
          }),
      });

    const result = await visionService.segmentImage('file://dish.jpg', null, {
      retryAttempts: 1,
      retryDelayMs: 0,
    });
    expect(result.isSimulatedFallback).toBe(false);
    expect(result.items[0].foodCode).toBe('PHO_BO');
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  test('auto-clears stale LAN AI_CUSTOM_URL on loadConfig so Vision routes via production API Gateway', async () => {
    AsyncStorage.__resetMockStorage();
    await AsyncStorage.setItem(STORAGE_KEYS.SERVER_IP, 'http://192.168.1.81:8080');
    await AsyncStorage.setItem(STORAGE_KEYS.AI_CUSTOM_URL, 'http://192.168.1.81:8000');

    const loaded = await ApiConfig.loadConfig();
    expect(loaded.serverIp).toBe(PRODUCTION_API_URL);
    expect(loaded.aiCustomUrl).toBe('');
    expect(ApiConfig.getAiServiceUrl()).toBe(PRODUCTION_API_URL);
  });

  test('builds Expo SDK 58 WinterCG-compatible FormDataPart with bytes() from local file URI', async () => {
    const OriginalXHR = global.XMLHttpRequest;
    const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);

    class MockLocalFileXHR {
      open(method, uri) {
        this.method = method;
        this.uri = uri;
      }
      send() {
        this.status = 0;
        this.response = jpegBytes.buffer;
        if (this.onload) this.onload();
      }
    }
    MockLocalFileXHR.__isNutriLensMock = true;
    global.XMLHttpRequest = MockLocalFileXHR;

    try {
      const part = await buildMultipartFilePart('file:///tmp/food_scan.jpg');
      expect(part.name).toBe('food_scan.jpg');
      expect(part.type).toBe('image/jpeg');
      expect(typeof part.bytes).toBe('function');
      const resolved = await part.bytes();
      expect(resolved).toBeInstanceOf(Uint8Array);
      expect(Array.from(resolved)).toEqual([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);

      // Verify against Expo SDK 58's actual convertFormDataAsync serializer!
      const { convertFormDataAsync } = require('expo/build/winter/fetch/convertFormData');
      const fd = {
        entries: () => [['image', part]],
      };
      const serialized = await convertFormDataAsync(fd, '----TestBoundary1234');
      expect(serialized.body).toBeInstanceOf(Uint8Array);
      const headerText = Buffer.from(serialized.body).toString('latin1');
      expect(headerText).toContain('filename="food_scan.jpg"');
      expect(headerText).toContain('content-type: image/jpeg');
    } finally {
      global.XMLHttpRequest = OriginalXHR;
    }
  });
});
