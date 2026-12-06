import type { ReactNode } from 'react';
import { Animated, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { useEntrance } from '../motion/use-entrance';
import { Text } from '../primitives/text';
import { duration } from '../tokens';
import type { RingTone } from '../components/progress-ring';

export interface Bar {
  /** Short label under the bar, e.g. "Mon". */
  label: string;
  value: number;
  /** Today: full strength and a bold label; other days are softer. */
  isCurrent?: boolean;
}

export interface BarChartProps {
  bars: readonly Bar[];
  /** Draws a dashed goal line. */
  goal?: number;
  tone?: RingTone;
  accessibilityLabel: string;
}

const PERCENT = 100;
const MUTED_OPACITY = 0.55;
/** Bars never vanish: an empty day still shows a 4% stub. */
const MIN_SHARE = 0.04;
/** Bars grow up from the baseline one after another, finishing within `duration.slow` + stagger. */
const STAGGER_MS = 40;

/** Daily bars (a week of minutes, water...). Labels are text; the summary is in the label. */
export function BarChart({ bars, goal, tone = 'move', accessibilityLabel }: BarChartProps) {
  const max = Math.max(1, goal ?? 0, ...bars.map((bar) => bar.value));
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <View style={styles.plot}>
        {goal ? <View style={styles.goal(goal / max)} /> : null}
        {bars.map((bar, index) => (
          <View key={`${bar.label}-${index}`} style={styles.column}>
            <GrowingBar delayMs={index * STAGGER_MS}>
              <View style={styles.bar(tone, bar.value / max, bar.isCurrent === true)} />
            </GrowingBar>
          </View>
        ))}
      </View>
      <View style={styles.labels} importantForAccessibility="no-hide-descendants">
        {bars.map((bar, index) => (
          <View key={`${bar.label}-${index}`} style={styles.column}>
            <Text
              variant={bar.isCurrent ? 'captionStrong' : 'caption'}
              align="center"
              tone={bar.isCurrent ? 'primary' : 'tertiary'}
            >
              {bar.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/** Scales its bar up from the bottom edge on first show (transform only). */
function GrowingBar({ delayMs, children }: { delayMs: number; children: ReactNode }) {
  const grow = useEntrance({ ms: duration.slow, delayMs });
  return (
    <Animated.View style={[styles.grow, { transform: [{ scaleY: grow }] }]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create((theme) => ({
  grow: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    transformOrigin: 'bottom',
  },
  plot: {
    height: theme.size.chart.bars,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: theme.space.sm,
  },
  column: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  bar: (tone: RingTone, share: number, isCurrent: boolean) => ({
    width: '100%',
    maxWidth: theme.size.barMax,
    height: `${Math.max(MIN_SHARE, Math.min(1, share)) * PERCENT}%`,
    borderRadius: theme.radius.sm,
    opacity: isCurrent ? 1 : MUTED_OPACITY,
    backgroundImage: tone === 'brand' && isCurrent ? theme.color.gradient.brand : undefined,
    backgroundColor:
      tone === 'brand'
        ? theme.color.brand.solid
        : tone === 'success'
          ? theme.color.status.success
          : theme.color.accent[tone],
  }),
  goal: (share: number) => ({
    position: 'absolute',
    start: 0,
    end: 0,
    bottom: `${share * PERCENT}%`,
    borderTopWidth: theme.size.border.hairline,
    borderStyle: 'dashed',
    borderColor: theme.color.border.strong,
  }),
  labels: {
    flexDirection: 'row',
    gap: theme.space.sm,
    paddingTop: theme.space.xs + theme.space.xxs,
  },
}));
