import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';

import { duration, easing } from '../tokens/motion';
import { canAnimate } from './reduce-motion';

export interface EntranceOptions {
  /** Defaults to `duration.slow`, the token for ring fills and reveals. */
  ms?: number;
  delayMs?: number;
}

const [x1, y1, x2, y2] = easing.enter;
const enterCurve = Easing.bezier(x1, y1, x2, y2);

/**
 * A 0 to 1 value that plays once when the component mounts, on the native driver. Use it only
 * for transform and opacity. Starts at 1 (no motion) when Reduce Motion is on or unknown.
 */
export function useEntrance({ ms = duration.slow, delayMs = 0 }: EntranceOptions = {}) {
  const [isAnimated] = useState(canAnimate);
  const [progress] = useState(() => new Animated.Value(isAnimated ? 0 : 1));
  useEffect(() => {
    if (!isAnimated) return undefined;
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: ms,
      delay: delayMs,
      easing: enterCurve,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [isAnimated, progress, ms, delayMs]);
  return progress;
}
