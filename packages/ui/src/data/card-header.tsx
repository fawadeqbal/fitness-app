import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName } from '../primitives/icon';
import { Text } from '../primitives/text';

export type CardHeaderTone = 'brand' | 'move' | 'eat' | 'drink';

export interface CardHeaderProps {
  icon: IconName;
  /** "Calories", "Water". Read as the card's heading. */
  label: string;
  tone?: CardHeaderTone;
  /** On the end: when the numbers are from, or a short figure ("750 / 2,750 ml"). */
  stamp?: string;
  /** A chevron after the stamp when the whole card opens something. */
  hasChevron?: boolean;
}

/**
 * The top line of an Apple Health style card: a coloured icon and label at the start, a quiet
 * stamp and chevron at the end. Colour is never the only cue: the label names the card.
 */
export function CardHeader({ icon, label, tone = 'brand', stamp, hasChevron }: CardHeaderProps) {
  return (
    <View style={styles.row}>
      <Icon name={icon} size="sm" tone={tone} isFilled />
      <View style={styles.label}>
        <Text variant="labelStrong" tone={tone} accessibilityRole="header" numberOfLines={1}>
          {label}
        </Text>
      </View>
      {stamp ? (
        <Text variant="caption" tone="tertiary" numberOfLines={1}>
          {stamp}
        </Text>
      ) : null}
      {hasChevron ? <Icon name="forward" size="sm" tone="tertiary" /> : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xs },
  label: { flex: 1, minWidth: 0 },
}));
