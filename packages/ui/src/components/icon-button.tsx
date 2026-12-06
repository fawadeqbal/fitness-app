import { Pressable } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName, type IconTone } from '../primitives/icon';

export type IconButtonSize = 'sm' | 'md' | 'player';

export interface IconButtonProps {
  icon: IconName;
  /** Required: an icon-only button must say what it does. */
  accessibilityLabel: string;
  onPress: () => void;
  /** `sm` 40 dp (with hit slop to 48), `md` 48 dp, `player` 64 dp for the workout player. */
  size?: IconButtonSize;
  tone?: IconTone;
  isFilled?: boolean;
  /** No fill at rest (inline row actions such as delete). */
  isQuiet?: boolean;
  /** The brand gradient, for a primary icon action such as Send. */
  isPrimary?: boolean;
  isDisabled?: boolean;
  /** A toggle that is on (camera locked, mirror): brand-soft fill, and screen readers hear "selected". */
  isSelected?: boolean;
  testID?: string;
}

/** Round icon button on a soft translucent fill (back, close, more). */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  size = 'md',
  tone = 'primary',
  isFilled = false,
  isQuiet = false,
  isPrimary = false,
  isDisabled = false,
  isSelected,
  testID,
}: IconButtonProps) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{
        disabled: isDisabled,
        ...(isSelected === undefined ? {} : { selected: isSelected }),
      }}
      hitSlop={size === 'sm' ? SM_HIT_SLOP : 0}
      style={({ pressed }) => [
        styles.button(size, pressed, isQuiet, isDisabled),
        isPrimary ? styles.primary : undefined,
        isSelected ? styles.selected : undefined,
      ]}
    >
      <Icon
        name={icon}
        tone={isPrimary ? 'onBrand' : isSelected ? 'onBrandSoft' : tone}
        size={size === 'player' ? 'xl' : size === 'sm' ? 'md' : 'lg'}
        isFilled={isFilled}
      />
    </Pressable>
  );
}

/** 40 + 4 + 4 = the 48 dp minimum target. */
const SM_HIT_SLOP = 4;

const styles = StyleSheet.create((theme) => ({
  button: (size: IconButtonSize, isPressed: boolean, isQuiet: boolean, isDisabled: boolean) => {
    const side = {
      sm: theme.size.control.sm,
      md: theme.size.touchMin,
      player: theme.size.touchPlayer,
    }[size];
    return {
      width: side,
      height: side,
      borderRadius: theme.radius.full,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: isPressed
        ? theme.color.bg.tintPressed
        : isQuiet
          ? 'transparent'
          : theme.color.bg.tintStrong,
      opacity: isDisabled ? theme.opacity.disabled : 1,
      transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
    };
  },
  primary: { backgroundImage: theme.color.gradient.brand },
  selected: { backgroundColor: theme.color.brand.soft },
}));
