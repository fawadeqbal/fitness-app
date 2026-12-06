import type { ReactNode } from 'react';
import { useUnistyles } from 'react-native-unistyles';

import { ProgressRing } from '../components/progress-ring';

export interface RestRingProps {
  /** Share of the rest still to go, 0 to 1. */
  progress: number;
  /** The last seconds of rest: the ring turns from blue to orange. */
  isEnding: boolean;
  /** Carries the time for screen readers, e.g. "Rest, 74 seconds left". */
  accessibilityLabel: string;
  /** The clock and its caption. */
  children: ReactNode;
}

/**
 * The workout player's rest timer: one big ring, readable from a bench. Blue while resting,
 * orange in the last seconds; the caller pairs the colour with words ("Get ready").
 */
export function RestRing({ progress, isEnding, accessibilityLabel, children }: RestRingProps) {
  const { theme } = useUnistyles();
  return (
    <ProgressRing
      diameter={theme.size.restRing.diameter}
      strokeWidth={theme.size.restRing.stroke}
      rings={[{ progress, tone: isEnding ? 'move' : 'drink' }]}
      accessibilityLabel={accessibilityLabel}
    >
      {children}
    </ProgressRing>
  );
}
