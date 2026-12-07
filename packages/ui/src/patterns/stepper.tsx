import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { IconButton } from '../components/icon-button';
import { Text } from '../primitives/text';

export interface StepperProps {
  label: string;
  /** Already formatted for display (unit converted, rounded). */
  value: string;
  unit?: string;
  decreaseLabel: string;
  increaseLabel: string;
  onDecrease: () => void;
  onIncrease: () => void;
  isDecreaseDisabled?: boolean;
}

/**
 * Big glanceable number with 64 dp minus and plus buttons: steppers over typing mid-set
 * (rulebook: error prevention, gym-proof targets).
 */
export function Stepper({
  label,
  value,
  unit,
  decreaseLabel,
  increaseLabel,
  onDecrease,
  onIncrease,
  isDecreaseDisabled = false,
}: StepperProps) {
  return (
    <View style={styles.stepper}>
      <Text variant="label" tone="tertiary" align="center">
        {label}
      </Text>
      <View
        style={styles.valueRow}
        accessible
        accessibilityLabel={`${label}: ${value}${unit ? ` ${unit}` : ''}`}
        accessibilityLiveRegion="polite"
      >
        <Text variant="numericL" align="center" isFit>
          {value}
        </Text>
        {unit ? (
          <Text variant="bodyStrong" tone="tertiary">
            {unit}
          </Text>
        ) : null}
      </View>
      <View style={styles.buttons}>
        <IconButton
          icon="remove"
          size="player"
          accessibilityLabel={decreaseLabel}
          onPress={onDecrease}
          isDisabled={isDecreaseDisabled}
        />
        <IconButton
          icon="add"
          size="player"
          accessibilityLabel={increaseLabel}
          onPress={onIncrease}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  stepper: {
    flex: 1,
    gap: theme.space.sm,
    padding: theme.space.md,
    borderRadius: theme.radius.card,
    borderCurve: 'continuous',
    backgroundColor: theme.color.bg.surface,
    alignItems: 'center',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: theme.space.xs,
  },
  buttons: {
    flexDirection: 'row',
    gap: theme.space.sm,
  },
}));
