import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';

export interface StatTileProps {
  value: string;
  label: string;
}

/** One number and what it means, read together by screen readers. */
export function StatTile({ value, label }: StatTileProps) {
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${value} ${label}`}>
      <Text variant="numericM" align="center">
        {value}
      </Text>
      <Text variant="caption" tone="secondary" align="center">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  tile: {
    flex: 1,
    gap: theme.space.xxs,
    paddingVertical: theme.space.md,
    paddingHorizontal: theme.space.sm,
    borderRadius: theme.radius.md,
    backgroundColor: theme.color.bg.surface,
  },
}));
