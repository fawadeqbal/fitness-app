import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';

export interface TagProps {
  /** One or two words: the move's type ("Isolation") or the muscle it works ("Chest"). */
  label: string;
}

/** A small tinted label under an exercise: what it is or what it works. Text, never colour alone. */
export function Tag({ label }: TagProps) {
  return (
    <View style={styles.tag}>
      <Text variant="captionStrong" tone="onBrandSoft" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export interface TagRowProps {
  labels: readonly string[];
}

/** Tags in a row that wraps to a second line rather than running off the card. */
export function TagRow({ labels }: TagRowProps) {
  return (
    <View style={styles.row}>
      {labels.map((label) => (
        <Tag key={label} label={label} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  tag: {
    minHeight: theme.size.tag,
    justifyContent: 'center',
    paddingHorizontal: theme.space.sm,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.color.brand.soft,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.xs + theme.space.xxs },
}));
