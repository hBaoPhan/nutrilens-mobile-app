import { Animated } from 'react-native';
import {
  animateButtonBounce,
  animateModalOpen,
  animateModalClose,
  animateGaugeSweep,
} from '../../src/utils/animations';

describe('Module 7: Micro-Interaction Animation Helpers', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  test('invokes bounce, modal open/close, and gauge sweep animations cleanly', () => {
    const scale = new Animated.Value(1);
    const opacity = new Animated.Value(0);
    const progress = new Animated.Value(0);

    const onBounce = jest.fn();
    const onOpen = jest.fn();
    const onClose = jest.fn();

    expect(() => animateButtonBounce(scale, onBounce)).not.toThrow();
    expect(() => animateModalOpen(scale, opacity, onOpen)).not.toThrow();
    expect(() => animateModalClose(scale, opacity, onClose)).not.toThrow();
    expect(() => animateGaugeSweep(progress, 75, 300)).not.toThrow();

    jest.advanceTimersByTime(1000);

    const fallbackCb = jest.fn();
    animateButtonBounce(null, fallbackCb);
    expect(fallbackCb).toHaveBeenCalledTimes(1);
  });
});
