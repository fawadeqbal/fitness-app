import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';

/** 0 = rest, 1 = a short session, 2 = a solid one, 3 = a big day. `null` = still to come. */
export type CalendarLevel = 0 | 1 | 2 | 3 | null;

export interface CalendarHeatProps {
  /** Oldest week first; each week is Monday to Sunday (seven entries). */
  weeks: readonly (readonly CalendarLevel[])[];
  /** Seven one-letter day names, Monday first, shown down the side. */
  dayLabels: readonly string[];
  /** The grid in words, e.g. "21 workouts in the last 12 weeks". */
  accessibilityLabel: string;
}

/** Strength of each level, as the opacity of the brand colour. Level 0 is the sunken surface. */
const LEVEL_OPACITY = [0, 0.35, 0.65, 1] as const;
const CELL_ASPECT = 1.5;

/**
 * Training calendar: one column per week, one square per day, darker for longer sessions.
 * The summary lives in the label and the caller's text, so colour is never the only signal.
 */
export function CalendarHeat({ weeks, dayLabels, accessibilityLabel }: CalendarHeatProps) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={styles.row}
    >
      <View style={styles.column} importantForAccessibility="no-hide-descendants">
        {dayLabels.map((label, index) => (
          <View key={`${label}-${index}`} style={styles.labelCell}>
            <Text variant="caption" tone="tertiary">
              {label}
            </Text>
          </View>
        ))}
      </View>
      {weeks.map((week, weekIndex) => (
        <View key={weekIndex} style={[styles.column, styles.week]}>
          {week.map((level, dayIndex) => (
            <View key={dayIndex} style={styles.cell(level)} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: { flexDirection: 'row', gap: theme.space.xs },
  column: { gap: theme.space.xs },
  week: { flex: 1 },
  labelCell: { flex: 1, justifyContent: 'center', paddingEnd: theme.space.xs },
  cell: (level: CalendarLevel) => ({
    aspectRatio: CELL_ASPECT,
    borderRadius: theme.radius.sm / 2,
    backgroundColor:
      level === null
        ? 'transparent'
        : level === 0
          ? theme.color.bg.sunken
          : theme.color.brand.solid,
    opacity: level === null || level === 0 ? 1 : LEVEL_OPACITY[level],
    borderWidth: level === null ? theme.size.border.hairline : 0,
    borderColor: theme.color.border.soft,
  }),
}));
