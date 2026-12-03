import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';
import type { RingTone } from '../components/progress-ring';

export interface Bar {
  /** Short label under the bar, e.g. "Mon". */
  label: string;
  value: number;
  /** Highlights today. */
  isCurrent?: boolean;
}

export interface BarChartProps {
  bars: readonly Bar[];
  /** Draws a goal line; bars that reach it are full strength. */
  goal?: number;
  tone?: RingTone;
  accessibilityLabel: string;
}

const PERCENT = 100;
const MUTED_OPACITY = 0.45;

/** Daily bars (a week of minutes, water...). Labels are text; the summary is in the label. */
export function BarChart({ bars, goal, tone = 'move', accessibilityLabel }: BarChartProps) {
  const max = Math.max(1, goal ?? 0, ...bars.map((bar) => bar.value));
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <View style={styles.plot}>
        {goal ? <View style={styles.goal(goal / max)} /> : null}
        {bars.map((bar, index) => (
          <View key={`${bar.label}-${index}`} style={styles.column}>
            <View
              style={styles.bar(tone, bar.value / max, goal === undefined || bar.value >= goal)}
            />
          </View>
        ))}
      </View>
      <View style={styles.labels} importantForAccessibility="no-hide-descendants">
        {bars.map((bar, index) => (
          <View key={`${bar.label}-${index}`} style={styles.column}>
            <Text variant="caption" align="center" tone={bar.isCurrent ? 'primary' : 'secondary'}>
              {bar.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  plot: {
    height: theme.size.chart.sm,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: theme.space.sm,
  },
  column: { flex: 1, alignItems: 'stretch', justifyContent: 'flex-end' },
  bar: (tone: RingTone, share: number, isFull: boolean) => ({
    height: `${Math.max(0, Math.min(1, share)) * PERCENT}%`,
    minHeight: share > 0 ? theme.space.xs : 0,
    borderRadius: theme.radius.sm,
    opacity: isFull ? 1 : MUTED_OPACITY,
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
  labels: { flexDirection: 'row', gap: theme.space.sm, paddingTop: theme.space.xs },
}));
