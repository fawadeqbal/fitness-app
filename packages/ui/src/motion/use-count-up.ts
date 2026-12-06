import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';

import { duration, easing } from '../tokens/motion';
import { canAnimate } from './reduce-motion';

const [x1, y1, x2, y2] = easing.enter;
const enterCurve = Easing.bezier(x1, y1, x2, y2);

/**
 * A number that rolls up from zero to `target` when it first appears (`duration.slow`).
 * Returns `target` straight away when Reduce Motion is on or unknown. Callers keep the final
 * value in their accessibility label, so screen readers never hear the count.
 */
export function useCountUp(target: number, ms: number = duration.slow): number {
  const [isAnimated] = useState(canAnimate);
  const [shown, setShown] = useState(isAnimated ? 0 : target);
  useEffect(() => {
    if (!isAnimated) return undefined;
    const value = new Animated.Value(0);
    const listener = value.addListener(({ value: next }) => setShown(Math.round(next)));
    const animation = Animated.timing(value, {
      toValue: target,
      duration: ms,
      easing: enterCurve,
      useNativeDriver: false,
    });
    animation.start(() => setShown(target));
    return () => {
      animation.stop();
      value.removeListener(listener);
    };
  }, [isAnimated, target, ms]);
  return isAnimated ? shown : target;
}
