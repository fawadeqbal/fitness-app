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
      <Text variant="caption" tone="tertiary" align="center">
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
    borderRadius: theme.radius.row,
    backgroundColor: theme.color.bg.surface,
    borderWidth: theme.size.border.hairline,
    borderColor: theme.color.border.soft,
    boxShadow: theme.elevation[1],
  },
}));
