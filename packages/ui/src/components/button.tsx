import { ActivityIndicator, Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Icon, type IconName, type IconTone } from '../primitives/icon';
import { Text } from '../primitives/text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
/** `player` is the 64 dp thumb-zone size for the workout player. */
export type ButtonSize = 'md' | 'lg' | 'player';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leadingIcon?: IconName;
  isLoading?: boolean;
  isDisabled?: boolean;
  /** Extra screen-reader context when the label alone is ambiguous. */
  accessibilityHint?: string;
  testID?: string;
}

const ICON_TONE: Readonly<Record<ButtonVariant, IconTone>> = {
  primary: 'onBrand',
  secondary: 'primary',
  ghost: 'brand',
  danger: 'onBrand',
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  leadingIcon,
  isLoading = false,
  isDisabled = false,
  accessibilityHint,
  testID,
}: ButtonProps) {
  const { theme } = useUnistyles();
  const isInactive = isDisabled || isLoading;
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isInactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isInactive, busy: isLoading }}
      style={({ pressed }) => styles.button(variant, size, pressed, isInactive)}
    >
      {isLoading ? (
        <ActivityIndicator
          color={variant === 'primary' ? theme.color.text.onBrand : theme.color.brand.solid}
        />
      ) : (
        <View style={styles.content}>
          {leadingIcon ? <Icon name={leadingIcon} tone={ICON_TONE[variant]} /> : null}
          <Text
            variant={size === 'md' ? 'label' : 'bodyStrong'}
            tone={variant === 'ghost' ? 'brand' : variant === 'secondary' ? 'primary' : 'onBrand'}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  button: (variant: ButtonVariant, size: ButtonSize, isPressed: boolean, isInactive: boolean) => {
    const background = {
      primary: isPressed ? theme.color.brand.solidPressed : theme.color.brand.solid,
      secondary: theme.color.bg.sunken,
      ghost: isPressed ? theme.color.brand.soft : 'transparent',
      danger: theme.color.status.danger,
    }[variant];
    const minHeight = size === 'player' ? theme.size.touchPlayer : theme.size.touchMin;
    return {
      minHeight: size === 'lg' ? theme.size.touchMin + theme.space.sm : minHeight,
      paddingHorizontal: size === 'md' ? theme.space.lg : theme.space.xl,
      borderRadius: theme.radius.full,
      backgroundColor: background,
      borderWidth: variant === 'secondary' ? theme.size.border.hairline : 0,
      borderColor: theme.color.border.subtle,
      alignItems: 'center',
      justifyContent: 'center',
      opacity: isInactive ? theme.opacity.disabled : 1,
      transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
    };
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
}));
