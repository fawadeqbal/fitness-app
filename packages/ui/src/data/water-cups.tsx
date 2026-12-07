import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

export interface WaterCupsProps {
  /** Cups drunk so far; extra cups past the goal still fill the row. */
  filled: number;
  /** Cups in the goal. */
  total: number;
}

/**
 * A row of cups, filled as the day goes: the picture of a water goal. Decorative, so the card
 * must say the numbers in text (screen readers skip it).
 */
export function WaterCups({ filled, total }: WaterCupsProps) {
  const count = Math.max(1, total);
  return (
    <View
      style={styles.row}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={styles.cup(index < filled)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: { flexDirection: 'row', gap: theme.space.xs },
  cup: (isFull: boolean) => ({
    flex: 1,
    height: theme.size.waterCup,
    borderRadius: theme.radius.sm,
    borderCurve: 'continuous',
    backgroundColor: isFull ? theme.color.accent.drink : theme.color.accent.drinkSoft,
  }),
}));
