import { Pressable } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName, type IconTone } from '../primitives/icon';

export interface IconButtonProps {
  icon: IconName;
  /** Required: an icon-only button must say what it does. */
  accessibilityLabel: string;
  onPress: () => void;
  /** `player` is 64 dp for the workout player. */
  size?: 'md' | 'player';
  tone?: IconTone;
  isDisabled?: boolean;
  testID?: string;
}

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  size = 'md',
  tone = 'primary',
  isDisabled = false,
  testID,
}: IconButtonProps) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: isDisabled }}
      style={({ pressed }) => styles.button(size, pressed, isDisabled)}
    >
      <Icon name={icon} tone={tone} size={size === 'player' ? 'xl' : 'lg'} />
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  button: (size: 'md' | 'player', isPressed: boolean, isDisabled: boolean) => {
    const side = size === 'player' ? theme.size.touchPlayer : theme.size.touchMin;
    return {
      width: side,
      height: side,
      borderRadius: theme.radius.full,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: isPressed ? theme.color.bg.sunken : theme.color.bg.raised,
      borderWidth: theme.size.border.hairline,
      borderColor: theme.color.border.subtle,
      opacity: isDisabled ? theme.opacity.disabled : 1,
      transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
    };
  },
}));
