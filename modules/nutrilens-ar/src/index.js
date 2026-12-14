import { Platform } from 'react-native';

let nativeModule = null;
let NativeArViewComponent = null;

try {
  // Dynamically require expo-modules-core so Expo Go & Jest stay 100% crash-free
  const expoModulesCore = require('expo-modules-core');
  if (expoModulesCore && typeof expoModulesCore.requireOptionalNativeModule === 'function') {
    nativeModule = expoModulesCore.requireOptionalNativeModule('NutriLensAr');
  }
  if (nativeModule && typeof expoModulesCore.requireNativeViewManager === 'function') {
    NativeArViewComponent = expoModulesCore.requireNativeViewManager('NutriLensAr');
  }
} catch {
  nativeModule = null;
  NativeArViewComponent = null;
}

/**
 * Returns true only when running inside an Expo Development / Production native build
 * on a physical device whose OS supports ARKit (iOS) / ARCore (Android).
 */
export function isNativeArAvailable() {
  if (!nativeModule || !NativeArViewComponent) return false;
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return false;
  try {
    return Boolean(nativeModule.isSupported && nativeModule.isSupported());
  } catch {
    return false;
  }
}

export function supportsLidarDepth() {
  if (!isNativeArAvailable()) return false;
  try {
    return Boolean(nativeModule.supportsLidarDepth && nativeModule.supportsLidarDepth());
  } catch {
    return false;
  }
}

export function getNativeArViewComponent() {
  return NativeArViewComponent;
}

export default {
  isNativeArAvailable,
  supportsLidarDepth,
  getNativeArViewComponent,
};
