import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName, type IconTone } from '../primitives/icon';
import { Text, type TextTone } from '../primitives/text';

export type TrendDirection = 'up' | 'down' | 'flat';

export interface TrendDeltaValue {
  direction: TrendDirection;
  /** Words, never colour alone: "+1.2 kg vs last week". */
  label: string;
  /** Green when the change is good (more steps, less weight when cutting). Neutral otherwise. */
  isGood?: boolean;
}

const ICON: Readonly<Record<TrendDirection, IconName>> = {
  up: 'trendingUp',
  down: 'trendingDown',
  flat: 'remove',
};

/** A small change marker: arrow plus words, tinted green only when the change is good. */
export function TrendDelta({ direction, label, isGood = false }: TrendDeltaValue) {
  const tone: TextTone & IconTone = isGood ? 'success' : 'tertiary';
  return (
    <View style={styles.row}>
      <Icon name={ICON[direction]} size="sm" tone={tone} />
      <Text variant="captionStrong" tone={tone} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xs, flexShrink: 1 },
}));
