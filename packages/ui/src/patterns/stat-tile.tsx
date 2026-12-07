import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';

export interface StatTileProps {
  value: string;
  label: string;
  /** The final number for screen readers when `value` is still rolling up. Defaults to `value`. */
  spokenValue?: string;
}

/** One number and what it means, read together by screen readers. */
export function StatTile({ value, label, spokenValue = value }: StatTileProps) {
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${spokenValue} ${label}`}>
      <Text variant="numericM" align="center" isFit>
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
