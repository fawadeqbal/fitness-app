import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

export interface RailProps {
  /** Read by screen readers before the items, e.g. "Quick workouts". */
  accessibilityLabel: string;
  children: ReactNode;
}

/**
 * A sideways row of cards that runs to the screen edges, so the next card peeks in and invites
 * a swipe. Room above and below keeps card shadows from being clipped.
 */
export function Rail({ accessibilityLabel, children }: RailProps) {
  return (
    <ScrollView
      horizontal
      accessibilityLabel={accessibilityLabel}
      showsHorizontalScrollIndicator={false}
      style={styles.bleed}
      contentContainerStyle={styles.row}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create((theme) => ({
  bleed: { marginHorizontal: -theme.space.lg },
  row: {
    flexDirection: 'row',
    gap: theme.space.md,
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.xs,
  },
}));
