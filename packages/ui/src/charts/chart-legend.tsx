import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';

export interface ChartLegendItem {
  label: string;
  /** A faint dot (raw readings) or a solid line (the trend). */
  mark: 'dot' | 'line';
}

/** Words for a chart's marks, so the chart never relies on shape or colour alone. */
export function ChartLegend({ items }: { items: readonly ChartLegendItem[] }) {
  return (
    <View style={styles.row}>
      {items.map((item) => (
        <View key={item.label} style={styles.item}>
          <View style={item.mark === 'dot' ? styles.dot : styles.line} />
          <Text variant="caption" tone="tertiary">
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const DOT_OPACITY = 0.4;

const styles = StyleSheet.create((theme) => ({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.lg },
  item: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xs + theme.space.xxs },
  dot: {
    width: theme.space.sm,
    height: theme.space.sm,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.brand.solid,
    opacity: DOT_OPACITY,
  },
  line: {
    width: theme.space.lg,
    height: theme.space.xxs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.brand.solid,
  },
}));
