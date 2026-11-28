import * as ImageManipulator from 'expo-image-manipulator';
import {
  computeStrictSquareCropRegion,
  cropImageToReticleSquare,
} from '../../src/utils/imageCropper';

describe('Module 5: Strict 1:1 Viewfinder Reticle Cropper', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('computes centered 1:1 square region for 16:9 landscape and 9:16 portrait frames', () => {
    const landscape = computeStrictSquareCropRegion(1920, 1080, 0.72);
    expect(landscape.width).toBe(landscape.height);
    expect(landscape.width).toBe(Math.floor(1080 * 0.72));
    expect(landscape.originX).toBe(Math.floor((1920 - landscape.width) / 2));
    expect(landscape.originY).toBe(Math.floor((1080 - landscape.height) / 2));

    const portrait = computeStrictSquareCropRegion(1080, 1920, 0.72);
    expect(portrait.width).toBe(portrait.height);
    expect(portrait.originX).toBe(Math.floor((1080 - portrait.width) / 2));
    expect(portrait.originY).toBe(Math.floor((1920 - portrait.height) / 2));
  });

  test('returns null for invalid or tiny dimensions', () => {
    expect(computeStrictSquareCropRegion(0, 0)).toBeNull();
    expect(computeStrictSquareCropRegion(10, 10)).toBeNull();
  });

  test('crops and resizes to 640x640 JPEG via expo-image-manipulator', async () => {
    ImageManipulator.manipulateAsync.mockResolvedValueOnce({
      uri: 'file://cropped_640.jpg',
      width: 640,
      height: 640,
    });

    const outUri = await cropImageToReticleSquare('file://raw_16x9.jpg', 1920, 1080);
    expect(outUri).toBe('file://cropped_640.jpg');
    expect(ImageManipulator.manipulateAsync).toHaveBeenCalledWith(
      'file://raw_16x9.jpg',
      expect.arrayContaining([
        expect.objectContaining({ crop: expect.objectContaining({ width: 777, height: 777 }) }),
        { resize: { width: 640, height: 640 } },
      ]),
      expect.objectContaining({ compress: 0.85, format: 'jpeg' })
    );
  });
});
