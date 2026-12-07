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

/**
 * A change, as a small pill: arrow plus words, green only when the change is good (never red, so
 * a quiet week never feels like a failure).
 */
export function TrendDelta({ direction, label, isGood = false }: TrendDeltaValue) {
  const tone: TextTone & IconTone = isGood ? 'success' : 'secondary';
  return (
    <View style={styles.pill(isGood)}>
      <Icon name={ICON[direction]} size="sm" tone={tone} />
      <Text variant="captionStrong" tone={tone} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  pill: (isGood: boolean) => ({
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexShrink: 1,
    gap: theme.space.xs,
    paddingVertical: theme.space.xxs,
    paddingHorizontal: theme.space.sm,
    borderRadius: theme.radius.full,
    backgroundColor: isGood ? theme.color.status.successSoft : theme.color.bg.tintStrong,
  }),
}));
