import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';
import { Button } from './button';

export interface SectionHeaderProps {
  title: string;
  /** Short context at the end, e.g. "3 of 10". */
  meta?: string;
  action?: { label: string; onPress: () => void };
}

export function SectionHeader({ title, meta, action }: SectionHeaderProps) {
  return (
    <View style={styles.row}>
      <View style={styles.title}>
        <Text variant="title" accessibilityRole="header">
          {title}
        </Text>
      </View>
      {meta ? (
        <Text variant="label" tone="tertiary">
          {meta}
        </Text>
      ) : null}
      {action ? <Button label={action.label} onPress={action.onPress} variant="ghost" /> : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    minHeight: theme.size.touchMin,
  },
  title: { flex: 1 },
}));
