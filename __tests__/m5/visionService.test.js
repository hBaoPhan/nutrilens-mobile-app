import {
  visionService,
  normalizeSegmentationResponse,
} from '../../src/services/visionService';
import { ApiConfig } from '../../src/config/api';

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
});
