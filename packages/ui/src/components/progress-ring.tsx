import type { ReactNode } from 'react';
import { Animated, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { useEntrance } from '../motion/use-entrance';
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
/** Entrance: the rings sweep a little and grow in; a closed ring pops slightly past full size. */
const ENTER_TURN = ['-50deg', '0deg'];
const ENTER_SCALE = [0.9, 1];
const CLOSED_POP_SCALE = [0.9, 1.06, 1];
const CLOSED_POP_AT = [0, 0.75, 1];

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
  const enter = useEntrance();
  const centre = diameter / 2;
  const isClosed = rings.some((ring) => ring.progress >= 1);
  const motion = {
    opacity: enter,
    transform: [
      { rotate: enter.interpolate({ inputRange: [0, 1], outputRange: ENTER_TURN }) },
      {
        scale: isClosed
          ? enter.interpolate({ inputRange: CLOSED_POP_AT, outputRange: CLOSED_POP_SCALE })
          : enter.interpolate({ inputRange: [0, 1], outputRange: ENTER_SCALE }),
      },
    ],
  };
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={styles.box(diameter)}
    >
      <Animated.View style={motion}>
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
      </Animated.View>
      {children ? <View style={styles.centre(strokeWidth)}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: (diameter: number) => ({ width: diameter, height: diameter }),
  // Inset by the stroke so a number inside never runs over the ring; fitted text shrinks to it.
  centre: (strokeWidth: number) => ({
    padding: strokeWidth,
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    alignItems: 'center',
    justifyContent: 'center',
  }),
});

export interface MiniRingProps {
  progress: number;
  tone: RingTone;
  accessibilityLabel: string;
  /** The number inside the ring. */
  children?: ReactNode;
  /** `macro` (64 dp) under the calories ring, or `calories` (120 dp) for calories left on Eat. */
  size?: 'macro' | 'calories';
}

/** One ring at a token size, e.g. a macro, or the calories left on Eat. */
export function MiniRing({
  progress,
  tone,
  accessibilityLabel,
  children,
  size = 'macro',
}: MiniRingProps) {
  const { theme } = useUnistyles();
  const token = size === 'calories' ? theme.size.caloriesRing : theme.size.macroRing;
  return (
    <ProgressRing
      rings={[{ progress, tone }]}
      diameter={token.diameter}
      strokeWidth={token.stroke}
      accessibilityLabel={accessibilityLabel}
    >
      {children}
    </ProgressRing>
  );
}

export interface ActivityRingsProps {
  /** Each 0 and up; past 1 the ring is closed. */
  move: number;
  exercise: number;
  steps: number;
  /** `lg` on the Activity card, `sm` for one day in its week strip. */
  size?: 'lg' | 'sm';
  accessibilityLabel: string;
}

/**
 * Move (coral), Exercise (green), Steps (sky), outside in, Apple Fitness style. Callers show the
 * numbers next to them as text; the label repeats them for screen readers.
 */
export function ActivityRings({
  move,
  exercise,
  steps,
  size = 'lg',
  accessibilityLabel,
}: ActivityRingsProps) {
  const { theme } = useUnistyles();
  const token = size === 'lg' ? theme.size.activityRings : theme.size.miniRings;
  return (
    <ProgressRing
      rings={[
        { progress: move, tone: 'move' },
        { progress: exercise, tone: 'eat' },
        { progress: steps, tone: 'drink' },
      ]}
      diameter={token.diameter}
      strokeWidth={token.stroke}
      accessibilityLabel={accessibilityLabel}
    />
  );
}
