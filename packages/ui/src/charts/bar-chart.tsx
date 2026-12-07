import type { ReactNode } from 'react';
import { Animated, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { useEntrance } from '../motion/use-entrance';
import { Text } from '../primitives/text';
import { duration } from '../tokens';
import type { RingTone } from '../components/progress-ring';

export interface Bar {
  /** Short label under the bar, e.g. "Mon". Empty for days that skip a label. */
  label: string;
  value: number;
  /** Today: full strength and a bold label; other days are softer. */
  isCurrent?: boolean;
  /** The number written above this bar, e.g. "3,418". Usually only on the current bar. */
  valueLabel?: string;
}

export interface BarChartProps {
  bars: readonly Bar[];
  /** Draws a dashed goal line. */
  goal?: number;
  /** Written at the start of the goal line, e.g. "Goal 8,000". */
  goalLabel?: string;
  tone?: RingTone;
  accessibilityLabel: string;
}

const PERCENT = 100;
const MUTED_OPACITY = 0.6;
/** Bars that are not zero never shrink below this, so a small day still shows. */
const MIN_SHARE = 0.04;
/** Bars grow up from the baseline one after another, finishing within `duration.slow` + stagger. */
const STAGGER_MS = 40;
/** Past this many bars (a month of days), columns sit closer together. */
const DENSE_BARS = 14;
/** A bar's number may be this many touch targets wide, wider than its column ("7 h 12 min"). */
const VALUE_LABEL_SPAN = 2;
const HALF = 2;

/** Edge bars pin their number to the chart's edge so it never spills out of the card. */
type LabelAnchor = 'start' | 'center' | 'end';
function labelAnchor(index: number, count: number): LabelAnchor {
  if (count > 1 && index === count - 1) return 'end';
  return index === 0 ? 'start' : 'center';
}

/**
 * Daily bars (a week of minutes, steps, water...). Every column has a soft track, so empty days
 * read as empty slots rather than blank space. The goal is a labelled dashed line, and the current
 * bar can carry its number. Labels are text; the whole summary is in the accessibility label.
 */
export function BarChart({
  bars,
  goal,
  goalLabel,
  tone = 'move',
  accessibilityLabel,
}: BarChartProps) {
  const max = Math.max(1, goal ?? 0, ...bars.map((bar) => bar.value));
  const isDense = bars.length > DENSE_BARS;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <View style={styles.frame}>
        <View style={styles.plot(isDense)}>
          {bars.map((bar, index) => {
            const share = bar.value > 0 ? Math.max(MIN_SHARE, Math.min(1, bar.value / max)) : 0;
            return (
              <View key={`${bar.label}-${index}`} style={styles.column}>
                <View style={styles.track(isDense)} />
                {share > 0 ? (
                  <GrowingBar delayMs={index * STAGGER_MS}>
                    <View style={styles.bar(tone, share, bar.isCurrent === true, isDense)} />
                  </GrowingBar>
                ) : null}
                {bar.valueLabel ? (
                  <View
                    style={styles.valueLabel(share, labelAnchor(index, bars.length))}
                    importantForAccessibility="no"
                  >
                    <Text variant="captionStrong" numberOfLines={1}>
                      {bar.valueLabel}
                    </Text>
                  </View>
                ) : null}
              </View>
            );
          })}
          {goal ? (
            <View style={styles.goal(goal / max)} pointerEvents="none">
              {goalLabel ? (
                <View style={styles.goalTag}>
                  <Text variant="caption" tone="tertiary" numberOfLines={1}>
                    {goalLabel}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>
      </View>
      <View style={styles.labels(isDense)} importantForAccessibility="no-hide-descendants">
        {bars.map((bar, index) => (
          <View key={`${bar.label}-${index}`} style={styles.labelColumn}>
            <Text
              variant={bar.isCurrent ? 'captionStrong' : 'caption'}
              align="center"
              tone={bar.isCurrent ? 'primary' : 'tertiary'}
              numberOfLines={1}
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
  // Room above the plot for a label on a full-height bar or the goal tag.
  frame: { paddingTop: theme.space.lg + theme.space.xs },
  grow: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
    transformOrigin: 'bottom',
  },
  plot: (isDense: boolean) => ({
    height: theme.size.chart.bars,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: isDense ? theme.space.xxs : theme.space.sm,
  }),
  // Stretched by the plot's fixed height. Not height: '100%': under a row of auto height,
  // Android resolves it against the scroll view and the day labels drop far below the bars.
  column: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'flex-end' },
  labelColumn: { flex: 1, alignItems: 'center' },
  // Centred by the column (no start/end offsets), the same width as its bar.
  track: (isDense: boolean) => ({
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: '100%',
    maxWidth: theme.size.barMax,
    borderRadius: isDense ? theme.space.xs : theme.radius.sm,
    backgroundColor: theme.color.bg.tint,
  }),
  bar: (tone: RingTone, share: number, isCurrent: boolean, isDense: boolean) => ({
    width: '100%',
    maxWidth: theme.size.barMax,
    height: `${share * PERCENT}%`,
    borderRadius: isDense ? theme.space.xs : theme.radius.sm,
    opacity: isCurrent ? 1 : MUTED_OPACITY,
    backgroundImage: tone === 'brand' && isCurrent ? theme.color.gradient.brand : undefined,
    backgroundColor:
      tone === 'brand'
        ? theme.color.brand.solid
        : tone === 'success'
          ? theme.color.status.success
          : theme.color.accent[tone],
  }),
  valueLabel: (share: number, anchor: LabelAnchor) => {
    const width = theme.size.touchMin * VALUE_LABEL_SPAN;
    const place =
      anchor === 'start'
        ? { start: 0, alignItems: 'flex-start' as const }
        : anchor === 'end'
          ? { end: 0, alignItems: 'flex-end' as const }
          : {
              start: `${PERCENT / HALF}%` as const,
              marginStart: -width / HALF,
              alignItems: 'center' as const,
            };
    return {
      position: 'absolute',
      bottom: `${share * PERCENT}%`,
      width,
      paddingBottom: theme.space.xxs,
      ...place,
    };
  },
  goal: (share: number) => ({
    position: 'absolute',
    start: 0,
    end: 0,
    bottom: `${Math.min(1, share) * PERCENT}%`,
    borderTopWidth: theme.size.border.hairline,
    borderStyle: 'dashed',
    borderColor: theme.color.border.strong,
  }),
  // At the start: the current bar (today) sits at the end, so its number never meets the tag.
  goalTag: {
    position: 'absolute',
    start: 0,
    bottom: theme.space.xxs,
    paddingHorizontal: theme.space.xs,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.color.bg.surface,
  },
  labels: (isDense: boolean) => ({
    flexDirection: 'row',
    gap: isDense ? theme.space.xxs : theme.space.sm,
    paddingTop: theme.space.xs + theme.space.xxs,
  }),
}));
