import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import type { AppTheme } from '../tokens';

export type RingTone = 'move' | 'eat' | 'drink' | 'xp' | 'brand' | 'success';

export interface RingSpec {
  /** 0 to 1; values above 1 show a full ring. */
  progress: number;
  tone: RingTone;
}

export interface ProgressRingProps {
  rings: readonly RingSpec[];
  /** Outer diameter in dp: pass a `size` token value from the caller's design, e.g. 128. */
  diameter: number;
  strokeWidth: number;
  /** Required: rings are graphics, so the label carries the numbers for screen readers. */
  accessibilityLabel: string;
  /** Centre content, such as a timer. */
  children?: ReactNode;
}

const ringColor = (theme: AppTheme, tone: RingTone): string =>
  tone === 'brand'
    ? theme.color.brand.solid
    : tone === 'success'
      ? theme.color.status.success
      : theme.color.accent[tone];

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
const QUARTER_TURN = '-90';
/** Space between nested rings, and the track's strength (the ring's own colour, faint). */
const RING_GAP = 3;
const TRACK_OPACITY = 0.16;

/**
 * One or more concentric rings (Move, Eat, Drink). Never colour alone: callers always show
 * the numbers next to the ring as text, and the label repeats them for screen readers.
 */
export function ProgressRing({
  rings,
  diameter,
  strokeWidth,
  accessibilityLabel,
  children,
}: ProgressRingProps) {
  const { theme } = useUnistyles();
  const centre = diameter / 2;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={styles.box(diameter)}
    >
      <Svg width={diameter} height={diameter}>
        {rings.map((ring, index) => {
          const radius = centre - strokeWidth / 2 - index * (strokeWidth + RING_GAP);
          const circumference = 2 * Math.PI * radius;
          return (
            <G key={`${ring.tone}-${index}`}>
              <Circle
                cx={centre}
                cy={centre}
                r={radius}
                stroke={ringColor(theme, ring.tone)}
                strokeOpacity={TRACK_OPACITY}
                strokeWidth={strokeWidth}
                fill="none"
              />
              <Circle
                cx={centre}
                cy={centre}
                r={radius}
                stroke={ringColor(theme, ring.tone)}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                fill="none"
                strokeDasharray={`${circumference} ${circumference}`}
                strokeDashoffset={circumference * (1 - clamp01(ring.progress))}
                transform={`rotate(${QUARTER_TURN} ${centre} ${centre})`}
              />
            </G>
          );
        })}
      </Svg>
      {children ? <View style={styles.centre}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: (diameter: number) => ({ width: diameter, height: diameter }),
  centre: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
