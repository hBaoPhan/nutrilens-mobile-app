import * as ImageManipulator from 'expo-image-manipulator';

/**
 * Computes the responsive 1:1 reticle square size in layout points for a given
 * camera viewport so it covers 72% of viewport width while staying clear of
 * top/bottom HUD controls on short screens.
 */
export function computeReticleFrameSize(viewportWidth, viewportHeight) {
  const vw = Number(viewportWidth) || 0;
  const vh = Number(viewportHeight) || 0;
  if (vw <= 0 || vh <= 0) return 280;
  return Math.max(160, Math.round(Math.min(vw * 0.72, vh * 0.52, 320)));
}

/**
 * Computes exact 1:1 square crop region inside the camera sensor frame.
 *
 * When `viewport` metadata (`{ viewportWidth, viewportHeight, reticleSize,
 * reticleCenterX, reticleCenterY }`) is supplied, projects the exact on-screen
 * reticle box through `resizeAspectFill` (`AVLayerVideoGravity.resizeAspectFill`
 * / Android `FILL_CENTER`) into image pixel coordinates so the 640x640 input
 * matches the live orange viewfinder brackets 1:1 with zero vertical drift.
 *
 * Without `viewport`, falls back to centered `reticleCoverageRatio` (default 0.72).
 */
export function computeStrictSquareCropRegion(
  imageWidth,
  imageHeight,
  reticleCoverageRatio = 0.72,
  viewport = null
) {
  const w = Math.floor(Number(imageWidth) || 0);
  const h = Math.floor(Number(imageHeight) || 0);
  if (w < 16 || h < 16) return null;

  const shortSide = Math.min(w, h);

  const vw = Number(viewport?.viewportWidth) || 0;
  const vh = Number(viewport?.viewportHeight) || 0;
  const reticleSize = Number(viewport?.reticleSize) || 0;

  if (vw > 0 && vh > 0 && reticleSize > 0) {
    // Live camera preview uses resizeAspectFill centered on the sensor frame
    const scale = Math.max(vw / w, vh / h);
    const visibleSensorWidth = vw / scale;
    const visibleSensorHeight = vh / scale;
    const visibleOriginX = (w - visibleSensorWidth) / 2;
    const visibleOriginY = (h - visibleSensorHeight) / 2;

    const reticleCenterX =
      typeof viewport.reticleCenterX === 'number' && Number.isFinite(viewport.reticleCenterX)
        ? viewport.reticleCenterX
        : vw / 2;
    const reticleCenterY =
      typeof viewport.reticleCenterY === 'number' && Number.isFinite(viewport.reticleCenterY)
        ? viewport.reticleCenterY
        : vh / 2;

    const rawSide = Math.round(reticleSize / scale);
    const side = Math.min(shortSide, Math.max(16, rawSide));

    const sensorCenterX = visibleOriginX + reticleCenterX / scale;
    const sensorCenterY = visibleOriginY + reticleCenterY / scale;

    const originX = Math.max(0, Math.min(w - side, Math.round(sensorCenterX - side / 2)));
    const originY = Math.max(0, Math.min(h - side, Math.round(sensorCenterY - side / 2)));

    return {
      originX,
      originY,
      width: side,
      height: side,
    };
  }

  const clampedRatio = Math.min(1.0, Math.max(0.3, Number(reticleCoverageRatio) || 0.72));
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
  { reticleCoverageRatio = 0.72, targetSize = 640, viewport = null } = {}
) {
  if (!uri) return uri;
  const cropRegion = computeStrictSquareCropRegion(
    imageWidth,
    imageHeight,
    reticleCoverageRatio,
    viewport
  );
  if (!cropRegion) return uri;

  try {
    const actions = [{ crop: cropRegion }];
    if (targetSize > 0 && cropRegion.width !== targetSize) {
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
