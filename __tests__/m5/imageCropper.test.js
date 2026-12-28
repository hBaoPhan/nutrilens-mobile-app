import * as ImageManipulator from 'expo-image-manipulator';
import {
  computeReticleFrameSize,
  computeStrictSquareCropRegion,
  cropImageToReticleSquare,
} from '../../src/utils/imageCropper';
import { scannerStyles } from '../../src/styles/scanner.styles';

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

  test('computes responsive 72%-width reticle size safely across iPhone screen sizes', () => {
    expect(computeReticleFrameSize(390, 844)).toBe(281);
    expect(computeReticleFrameSize(430, 932)).toBe(310);
    expect(computeReticleFrameSize(375, 667)).toBe(270);
    expect(computeReticleFrameSize(0, 0)).toBe(280);
  });

  test('projects exact 1:1 viewport reticle through resizeAspectFill for iOS and Android captures', () => {
    // iOS capture already aspect-matched to 390x844 preview (1862x4032)
    const iosCrop = computeStrictSquareCropRegion(1862, 4032, 0.72, {
      viewportWidth: 390,
      viewportHeight: 844,
      reticleSize: 281,
      reticleCenterX: 195,
      reticleCenterY: 422,
    });
    expect(iosCrop.width).toBe(iosCrop.height);
    expect(iosCrop.originX).toBe(1862 - (iosCrop.originX + iosCrop.width));
    expect(iosCrop.originY).toBe(4032 - (iosCrop.originY + iosCrop.height));
    expect(iosCrop.width / 1862).toBeCloseTo(281 / 390, 2);

    // Android full 4:3 sensor capture (3000x4000) previewed via FILL_CENTER on 390x844
    const androidCrop = computeStrictSquareCropRegion(3000, 4000, 0.72, {
      viewportWidth: 390,
      viewportHeight: 844,
      reticleSize: 281,
      reticleCenterX: 195,
      reticleCenterY: 422,
    });
    const expectedScale = 844 / 4000;
    expect(androidCrop.width).toBe(Math.round(281 / expectedScale));
    expect(androidCrop.height).toBe(androidCrop.width);
    expect(androidCrop.originX).toBe(Math.round(1500 - androidCrop.width / 2));
    expect(androidCrop.originY).toBe(Math.round(2000 - androidCrop.height / 2));

    // Tracks any vertical reticle center offset accurately in sensor pixels
    const shiftedCrop = computeStrictSquareCropRegion(3000, 4000, 0.72, {
      viewportWidth: 390,
      viewportHeight: 844,
      reticleSize: 281,
      reticleCenterX: 195,
      reticleCenterY: 462, // +40pt downward
    });
    expect(shiftedCrop.originY - androidCrop.originY).toBe(Math.round(40 / expectedScale));
  });

  test('anchors camera surface and reticle layer to identical full-screen absolute bounds', () => {
    for (const styleObj of [scannerStyles.camera, scannerStyles.centerReticleContainer]) {
      expect(styleObj).toMatchObject({
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      });
    }
    expect(scannerStyles.centerReticleContainer).toMatchObject({
      alignItems: 'center',
      justifyContent: 'center',
    });
  });
});
