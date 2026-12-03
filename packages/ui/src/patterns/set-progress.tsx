import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

export interface SetProgressProps {
  done: number;
  total: number;
  /** e.g. "4 of 13 sets done". */
  accessibilityLabel: string;
}

/** Segmented bar: one segment per set in the workout (visibility of system status). */
export function SetProgress({ done, total, accessibilityLabel }: SetProgressProps) {
  return (
    <View
      style={styles.bar}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: total, now: done }}
    >
      {Array.from({ length: total }, (_, index) => (
        <View key={index} style={styles.segment(index < done)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  bar: {
    flex: 1,
    flexDirection: 'row',
    gap: theme.space.xxs,
  },
  segment: (isDone: boolean) => ({
    flex: 1,
    height: theme.space.xs + theme.space.xxs,
    borderRadius: theme.radius.full,
    backgroundColor: isDone ? theme.color.accent.move : theme.color.border.subtle,
  }),
}));
