import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon } from '../primitives/icon';
import { Text } from '../primitives/text';

export type WeekDayState = 'done' | 'today' | 'rest' | 'open';

export interface WeekDay {
  /** One letter or short name, e.g. "M". */
  label: string;
  state: WeekDayState;
}

export interface WeekStripProps {
  days: readonly WeekDay[];
  /** The week in words, e.g. "2 of 4 workouts done this week". */
  accessibilityLabel: string;
}

/** Seven day dots: a tick for a trained day, a ring for today, a moon for a planned rest day. */
export function WeekStrip({ days, accessibilityLabel }: WeekStripProps) {
  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="summary"
      accessibilityLabel={accessibilityLabel}
    >
      {days.map((day, index) => (
        <View key={`${day.label}-${index}`} style={styles.day}>
          <Text
            variant={day.state === 'today' ? 'captionStrong' : 'caption'}
            tone={day.state === 'today' ? 'primary' : 'tertiary'}
          >
            {day.label}
          </Text>
          <View style={styles.dot(day.state)}>
            {day.state === 'done' ? <Icon name="check" size="sm" tone="onAccent" /> : null}
            {day.state === 'rest' ? <Icon name="night" size="sm" tone="tertiary" /> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  // Seven equal columns: on a narrow phone the dots shrink instead of running off the card.
  row: { flexDirection: 'row', gap: theme.space.xxs },
  day: { flex: 1, minWidth: 0, alignItems: 'center', gap: theme.space.xs },
  dot: (state: WeekDayState) => ({
    width: '100%',
    maxWidth: theme.size.dayDot,
    aspectRatio: 1,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: state === 'done' ? theme.color.accent.move : theme.color.bg.tintStrong,
    borderWidth: state === 'today' ? theme.size.border.thick : 0,
    borderColor: theme.color.brand.solid,
  }),
}));
