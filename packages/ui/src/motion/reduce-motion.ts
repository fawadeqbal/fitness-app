import { AccessibilityInfo } from 'react-native';

/**
 * The system Reduce Motion setting, read once at launch and kept current.
 *
 * Decorative motion (rings sweeping in, numbers rolling up, confetti) runs only when the setting
 * is known to be off. Until it is known, and in tests, everything renders in its final state, so
 * no screen ever depends on an animation to show its numbers.
 */
let isReduced: boolean | undefined;

/** Call once when the app starts (the shell does). Safe to call again. */
export function primeReduceMotion(): Promise<boolean> {
  return AccessibilityInfo.isReduceMotionEnabled().then((value) => {
    isReduced = value;
    return value;
  });
}

/** Keeps the cached value current when the person changes the setting while the app runs. */
export function followReduceMotion(): () => void {
  const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
    isReduced = value;
  });
  return () => subscription.remove();
}

/** True only when Reduce Motion is known to be off. */
export function canAnimate(): boolean {
  return isReduced === false;
}

/** Test hook: set the cached value directly. */
export function setReduceMotionForTests(value: boolean | undefined): void {
  isReduced = value;
}
