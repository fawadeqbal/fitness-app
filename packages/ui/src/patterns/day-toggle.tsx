import { Pressable } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon } from '../primitives/icon';
import { Text } from '../primitives/text';

export interface DayToggleProps {
  /** Short visible label ("Mo"). */
  label: string;
  /** Full name for screen readers ("Monday"). */
  accessibilityLabel: string;
  isSelected: boolean;
  onPress: () => void;
  testID?: string;
}

/**
 * One weekday in a training week: solid brand with a dumbbell when it is a training day, a
 * quiet tile with a moon when it is rest. The icon changes too, so the state never relies on
 * colour alone.
 */
export function DayToggle({
  label,
  accessibilityLabel,
  isSelected,
  onPress,
  testID,
}: DayToggleProps) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: isSelected }}
      style={({ pressed }) => styles.day(isSelected, pressed)}
    >
      <Text variant="captionStrong" tone={isSelected ? 'onBrand' : 'secondary'} align="center">
        {label}
      </Text>
      <Icon
        name={isSelected ? 'train' : 'rest'}
        size="md"
        tone={isSelected ? 'onBrand' : 'secondary'}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  day: (isSelected: boolean, isPressed: boolean) => ({
    minHeight: theme.size.tile.day,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.xs,
    borderRadius: theme.radius.md,
    borderWidth: theme.size.border.thick,
    borderColor: isSelected
      ? theme.color.brand.solid
      : isPressed
        ? theme.color.border.strong
        : theme.color.border.soft,
    backgroundColor: isSelected ? theme.color.brand.solid : theme.color.bg.surface,
    transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
  }),
}));
