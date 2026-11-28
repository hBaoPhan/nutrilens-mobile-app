import { Animated, Easing } from 'react-native';

/**
 * Lightweight 60-FPS UI animation helpers mirroring Unity NutriLensUIAnimationHelper.cs.
 * All transforms & opacity animations use native driver where supported.
 */
export function animateButtonBounce(scaleAnim, onComplete) {
  if (!scaleAnim) {
    if (onComplete) onComplete();
    return;
  }

  Animated.sequence([
    Animated.timing(scaleAnim, {
      toValue: 0.93,
      duration: 80,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }),
    Animated.spring(scaleAnim, {
      toValue: 1.0,
      friction: 5,
      tension: 180,
      useNativeDriver: true,
    }),
  ]).start(() => {
    if (onComplete) onComplete();
  });
}

export function animateModalOpen(scaleAnim, opacityAnim, onComplete) {
  if (!scaleAnim || !opacityAnim) {
    if (onComplete) onComplete();
    return;
  }

  scaleAnim.setValue(0.84);
  opacityAnim.setValue(0);

  Animated.parallel([
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 7,
      tension: 120,
      useNativeDriver: true,
    }),
    Animated.timing(opacityAnim, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }),
  ]).start(() => {
    if (onComplete) onComplete();
  });
}

export function animateModalClose(scaleAnim, opacityAnim, onComplete) {
  if (!scaleAnim || !opacityAnim) {
    if (onComplete) onComplete();
    return;
  }

  Animated.parallel([
    Animated.timing(scaleAnim, {
      toValue: 0.9,
      duration: 160,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }),
    Animated.timing(opacityAnim, {
      toValue: 0,
      duration: 160,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }),
  ]).start(() => {
    if (onComplete) onComplete();
  });
}

export function animateGaugeSweep(progressAnim, toValue, duration = 450) {
  if (!progressAnim) return;
  Animated.timing(progressAnim, {
    toValue,
    duration,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: false,
  }).start();
}
