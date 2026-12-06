import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';

/** At most this many marks under a day; more still reads in the accessibility label. */
const MAX_MARKS = 3;

export interface PickerDay {
  /** Stable key, e.g. the ISO date. */
  key: string;
  /** Short weekday ("Mon"). */
  weekday: string;
  /** Day of the month ("8"). */
  date: string;
  /** Full sentence for screen readers ("Tuesday 8 December, 2 planned"). */
  accessibilityLabel: string;
  isToday: boolean;
  /** How many things are planned: drawn as up to three marks. */
  plannedCount: number;
}

export interface WeekDayPickerProps {
  days: readonly PickerDay[];
  selectedKey: string;
  onSelect: (key: string) => void;
  /** Names the row ("Days of the week"). */
  accessibilityLabel: string;
}

/**
 * Seven days in a row, iPhone Calendar style: the picked day is a filled circle, today has a
 * ring, and small marks under each day show how much is planned (the count is also spoken).
 */
export function WeekDayPicker({
  days,
  selectedKey,
  onSelect,
  accessibilityLabel,
}: WeekDayPickerProps) {
  return (
    <View style={styles.row} accessibilityRole="tablist" accessibilityLabel={accessibilityLabel}>
      {days.map((day) => {
        const isSelected = day.key === selectedKey;
        return (
          <Pressable
            key={day.key}
            testID={`day-${day.key}`}
            onPress={() => onSelect(day.key)}
            accessibilityRole="tab"
            accessibilityLabel={day.accessibilityLabel}
            accessibilityState={{ selected: isSelected }}
            style={({ pressed }) => styles.day(pressed)}
          >
            <Text
              variant={day.isToday ? 'captionStrong' : 'caption'}
              tone={day.isToday ? 'brand' : 'tertiary'}
            >
              {day.weekday}
            </Text>
            <View style={styles.date(isSelected, day.isToday)}>
              <Text variant="bodyStrong" tone={isSelected ? 'onBrand' : 'primary'}>
                {day.date}
              </Text>
            </View>
            <View style={styles.marks}>
              {Array.from({ length: Math.min(MAX_MARKS, day.plannedCount) }, (_, index) => (
                <View key={index} style={styles.mark} />
              ))}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  day: (isPressed: boolean) => ({
    flex: 1,
    minWidth: theme.size.touchMin - theme.space.sm,
    minHeight: theme.size.touchMin,
    alignItems: 'center',
    gap: theme.space.xs,
    paddingVertical: theme.space.xs,
    borderRadius: theme.radius.md,
    backgroundColor: isPressed ? theme.color.bg.sunken : 'transparent',
    transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
  }),
  date: (isSelected: boolean, isToday: boolean) => ({
    width: theme.size.planDay.date,
    height: theme.size.planDay.date,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: isSelected ? theme.color.brand.solid : 'transparent',
    borderWidth: isToday && !isSelected ? theme.size.border.thick : 0,
    borderColor: theme.color.brand.solid,
  }),
  marks: {
    flexDirection: 'row',
    gap: theme.space.xxs,
    height: theme.size.planDay.mark,
  },
  mark: {
    width: theme.size.planDay.mark,
    height: theme.size.planDay.mark,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.accent.move,
  },
}));
