import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';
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

/** Daily bars (a week of minutes, water...). Labels are text; the summary is in the label. */
export function BarChart({ bars, goal, tone = 'move', accessibilityLabel }: BarChartProps) {
  const max = Math.max(1, goal ?? 0, ...bars.map((bar) => bar.value));
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <View style={styles.plot}>
        {goal ? <View style={styles.goal(goal / max)} /> : null}
        {bars.map((bar, index) => (
          <View key={`${bar.label}-${index}`} style={styles.column}>
            <View style={styles.bar(tone, bar.value / max, bar.isCurrent === true)} />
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

const styles = StyleSheet.create((theme) => ({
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
    borderTopLeftRadius: theme.radius.sm / 2,
    borderTopRightRadius: theme.radius.sm / 2,
    opacity: isCurrent ? 1 : MUTED_OPACITY,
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
