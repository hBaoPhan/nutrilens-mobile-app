import * as ImageManipulator from 'expo-image-manipulator';

/**
 * Computes exact centered 1:1 square crop region inside the camera sensor frame
 * matching Unity's CropViewfinderExact reticle coverage ratio (default 0.72).
 */
export function computeStrictSquareCropRegion(
  imageWidth,
  imageHeight,
  reticleCoverageRatio = 0.72
) {
  const w = Math.floor(Number(imageWidth) || 0);
  const h = Math.floor(Number(imageHeight) || 0);
  if (w < 16 || h < 16) return null;

  const clampedRatio = Math.min(1.0, Math.max(0.3, Number(reticleCoverageRatio) || 0.72));
  const shortSide = Math.min(w, h);
  const side = Math.max(16, Math.floor(shortSide * clampedRatio));

  const originX = Math.max(0, Math.floor((w - side) / 2));
  const originY = Math.max(0, Math.floor((h - side) / 2));

  return {
    originX,
    originY,
    width: Math.min(side, w - originX),
    height: Math.min(side, h - originY),
  };
}

/**
 * Crops the captured camera frame strictly to the 1:1 viewfinder reticle
 * and resizes to 640x640 JPEG for optimal YOLOv8-seg tensor utilization.
 */
export async function cropImageToReticleSquare(
  uri,
  imageWidth,
  imageHeight,
  { reticleCoverageRatio = 0.72, targetSize = 640 } = {}
) {
  if (!uri) return uri;
  const cropRegion = computeStrictSquareCropRegion(
    imageWidth,
    imageHeight,
    reticleCoverageRatio
  );
  if (!cropRegion) return uri;

  try {
    const actions = [{ crop: cropRegion }];
    if (targetSize > 0 && cropRegion.width > targetSize) {
      actions.push({ resize: { width: targetSize, height: targetSize } });
    }

    const manipulated = await ImageManipulator.manipulateAsync(uri, actions, {
      compress: 0.85,
      format: ImageManipulator.SaveFormat.JPEG,
    });
    return manipulated?.uri || uri;
  } catch (err) {
    console.warn('[NutriLens] Strict 1:1 reticle crop skipped:', err?.message);
    return uri;
  }
}
