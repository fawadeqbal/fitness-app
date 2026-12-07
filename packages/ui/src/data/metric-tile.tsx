import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName } from '../primitives/icon';
import { IconBadge, type IconBadgeTone } from '../components/icon-badge';
import { ProgressBar } from '../components/progress-bar';
import type { RingTone } from '../components/progress-ring';
import { Text } from '../primitives/text';
import { TrendDelta, type TrendDeltaValue } from './trend-delta';

export type MetricTone = Extract<
  IconBadgeTone,
  'brand' | 'move' | 'eat' | 'drink' | 'xp' | 'neutral'
>;

export interface MetricTileProps {
  icon: IconName;
  tone?: MetricTone;
  /** What the number is: "Steps", "Distance". */
  label: string;
  /** The number, already formatted for the locale: "8,214". `METRIC_EMPTY` when there is none. */
  value: string;
  /** Shown smaller after the value: "km", "kg". */
  unit?: string;
  delta?: TrendDeltaValue;
  /** One quiet line under the value: "Goal 8,000", "Last night". */
  caption?: string;
  /** 0 to 1 toward a goal; drawn as a thin bar under the value, with `caption` saying the goal. */
  progress?: number;
  /** When the number is from, in the top corner like Apple Health: "7:39 PM", "Dec 7", "Today". */
  stamp?: string;
  /** A small chart beside the number, usually a 7-day `Sparkline`. Decorative. */
  chart?: ReactNode;
  onPress?: () => void;
  testID?: string;
}

const LABEL_LINES = 2;
/** Past this font scale every tile is already one per row on a phone. */
const MAX_TILE_SCALE = 2;

/** Shown when there is no number yet; screen readers skip it and read the caption instead. */
export const METRIC_EMPTY = '–';

const BAR_TONE: Readonly<Record<MetricTone, RingTone>> = {
  brand: 'brand',
  move: 'move',
  eat: 'eat',
  drink: 'drink',
  xp: 'xp',
  neutral: 'brand',
};

/**
 * One metric as a tile: tinted icon, label, a big tabular number with its unit, and an optional
 * change or caption. Same size and rhythm everywhere, so a grid of them lines up. With no number
 * (`METRIC_EMPTY`) it shrinks to the label and caption, greyed, so empty tiles take little room.
 */
export function MetricTile({
  icon,
  tone = 'brand',
  label,
  value,
  unit,
  delta,
  caption,
  progress,
  stamp,
  chart,
  onPress,
  testID,
}: MetricTileProps) {
  const isEmpty = value === METRIC_EMPTY;
  const spokenValue = isEmpty ? undefined : unit ? `${value} ${unit}` : value;
  const spokenDelta = isEmpty ? undefined : delta?.label;
  const spoken = [label, spokenValue, spokenDelta, caption, isEmpty ? undefined : stamp]
    .filter(Boolean)
    .join(', ');
  const body: ReactNode = (
    <>
      <View style={styles.head}>
        <IconBadge icon={icon} tone={isEmpty ? 'neutral' : tone} size="sm" />
        {/* Label and stamp share one column so neither squeezes the other to "We…" on a narrow
            tile; a long label wraps to a second line. */}
        <View style={styles.label}>
          <Text variant="label" tone="secondary" numberOfLines={LABEL_LINES}>
            {label}
          </Text>
          {stamp ? (
            <Text variant="caption" tone="tertiary" numberOfLines={1}>
              {stamp}
            </Text>
          ) : null}
        </View>
        {onPress ? <Icon name="forward" size="sm" tone="tertiary" /> : null}
      </View>
      {isEmpty ? null : (
        <View style={styles.valueRow}>
          <View style={styles.value}>
            <Text variant="numericM" isFit>
              {value}
              {unit ? (
                <Text variant="labelStrong" tone="tertiary">
                  {` ${unit}`}
                </Text>
              ) : null}
            </Text>
          </View>
          {chart}
        </View>
      )}
      {progress !== undefined && !isEmpty ? (
        // The tile already reads the numbers; the bar is a picture of them.
        <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <ProgressBar
            progress={progress}
            tone={BAR_TONE[tone]}
            thickness="sm"
            accessibilityLabel={spoken}
          />
        </View>
      ) : null}
      {delta && !isEmpty ? <TrendDelta {...delta} /> : null}
      {caption ? (
        <Text variant="caption" tone="tertiary" numberOfLines={2}>
          {caption}
        </Text>
      ) : null}
    </>
  );
  if (onPress) {
    return (
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={spoken}
        onPress={onPress}
        style={({ pressed }) => styles.tile(pressed)}
      >
        {body}
      </Pressable>
    );
  }
  return (
    <View testID={testID} style={styles.tile(false)} accessible accessibilityLabel={spoken}>
      {body}
    </View>
  );
}

/** Two tiles per row, equal widths; an odd last tile keeps half width so the grid stays even. */
export function MetricGrid({ children }: { children: ReactNode }) {
  return <View style={styles.grid}>{children}</View>;
}

const styles = StyleSheet.create((theme, rt) => ({
  tile: (isPressed: boolean) => ({
    flexGrow: 1,
    flexBasis: '40%',
    // Grows with the system font size (to a cap), so large text gets a full-width tile instead of
    // labels broken mid-word.
    minWidth: theme.size.metricTileMin * Math.min(Math.max(rt.fontScale, 1), MAX_TILE_SCALE),
    gap: theme.space.xs,
    padding: theme.space.md,
    borderRadius: theme.radius.row,
    borderCurve: 'continuous',
    // A surface with a hairline, so tiles read as tiles in dark mode too (sunken = canvas there).
    backgroundColor: isPressed ? theme.color.bg.raised : theme.color.bg.surface,
    borderWidth: theme.size.border.hairline,
    borderColor: theme.color.border.soft,
    transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
  }),
  head: { flexDirection: 'row', alignItems: 'center', gap: theme.space.sm },
  label: { flex: 1, minWidth: 0 },
  valueRow: { flexDirection: 'row', alignItems: 'flex-end', gap: theme.space.xs },
  value: { flex: 1, minWidth: 0 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.sm },
}));
