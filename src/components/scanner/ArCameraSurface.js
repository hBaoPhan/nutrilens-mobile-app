import React, { forwardRef, useImperativeHandle, useRef, useCallback } from 'react';
import { CameraView } from 'expo-camera';
import {
  isNativeArAvailable,
  getNativeArViewComponent,
} from '../../../modules/nutrilens-ar/src';

/**
 * Unified camera surface that renders the native ARKit/ARCore view when running
 * inside an Expo Development / Production build on a supported device, and falls
 * back transparently to Expo CameraView in Expo Go, Web, Jest, or 2D mode.
 */
export const ArCameraSurface = forwardRef(function ArCameraSurface(
  {
    arEnabled = false,
    facing = 'back',
    torch = false,
    showPlaneGrid = true,
    onTrackingUpdate,
    style,
  },
  ref
) {
  const cameraViewRef = useRef(null);
  const arViewRef = useRef(null);

  const NativeArView = getNativeArViewComponent();
  const useNativeAr = Boolean(
    arEnabled && facing === 'back' && isNativeArAvailable() && NativeArView
  );

  const handleNativeTrackingEvent = useCallback(
    (event) => {
      if (!onTrackingUpdate) return;
      const payload = event && event.nativeEvent ? event.nativeEvent : event;
      if (payload) {
        onTrackingUpdate(payload);
      }
    },
    [onTrackingUpdate]
  );

  useImperativeHandle(
    ref,
    () => ({
      isUsingNativeAr: () => useNativeAr,

      captureArFrame: async () => {
        if (!useNativeAr || !arViewRef.current || !arViewRef.current.captureArFrame) {
          throw new Error('Native AR view is not active');
        }
        return arViewRef.current.captureArFrame();
      },

      takePictureAsync: async (options) => {
        if (!cameraViewRef.current || !cameraViewRef.current.takePictureAsync) {
          throw new Error('CameraView is not mounted');
        }
        return cameraViewRef.current.takePictureAsync(options);
      },

      setAnchoredCallouts: (callouts) => {
        if (useNativeAr && arViewRef.current && arViewRef.current.setAnchoredCallouts) {
          try {
            arViewRef.current.setAnchoredCallouts(callouts);
          } catch (e) {
            console.warn('[NutriLens] Failed to anchor 3D AR callouts:', e?.message);
          }
        }
      },

      clearCallouts: () => {
        if (useNativeAr && arViewRef.current && arViewRef.current.clearCallouts) {
          try {
            arViewRef.current.clearCallouts();
          } catch (e) {
            console.warn('[NutriLens] Failed to clear 3D AR callouts:', e?.message);
          }
        }
      },
    }),
    [useNativeAr]
  );

  if (useNativeAr) {
    return (
      <NativeArView
        ref={arViewRef}
        testID="native-ar-view"
        style={style}
        torchEnabled={torch}
        showPlaneGrid={showPlaneGrid}
        onTrackingUpdate={handleNativeTrackingEvent}
      />
    );
  }

  return (
    <CameraView
      ref={cameraViewRef}
      style={style}
      facing={facing}
      enableTorch={torch}
      active
    />
  );
});
