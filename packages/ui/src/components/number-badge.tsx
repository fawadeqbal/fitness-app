import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';

/** A step's number in a soft brand circle (how-to steps). Decorative: the list gives the order. */
export function NumberBadge({ value }: { value: number }) {
  return (
    <View style={styles.badge} importantForAccessibility="no-hide-descendants">
      <Text variant="numericS" tone="onBrandSoft">
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  badge: {
    width: theme.size.avatar.sm,
    height: theme.size.avatar.sm,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.color.brand.soft,
  },
}));
