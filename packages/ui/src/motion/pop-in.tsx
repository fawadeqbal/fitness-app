import type { ReactNode } from 'react';
import { Animated } from 'react-native';

import { duration } from '../tokens/motion';
import { useEntrance } from './use-entrance';

const POP_AT = [0, 0.6, 1];
const POP_SCALE = [0.4, 1.15, 1];

/**
 * Pops its child in when it first appears (a check on a logged set, a badge). `duration.base`,
 * transform and opacity only; with Reduce Motion the child simply appears.
 */
export function PopIn({ children }: { children: ReactNode }) {
  const pop = useEntrance({ ms: duration.base });
  return (
    <Animated.View
      style={{
        opacity: pop,
        transform: [{ scale: pop.interpolate({ inputRange: POP_AT, outputRange: POP_SCALE }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}
