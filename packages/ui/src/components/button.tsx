import { ActivityIndicator, Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Icon, type IconName, type IconTone } from '../primitives/icon';
import { Text } from '../primitives/text';
import type { AppTheme, TextVariant } from '../tokens';

/**
 * - `primary`: the one main action on a screen, a gradient pill with a soft glow.
 * - `move`: the same pill in the Move gradient (workout actions).
 * - `secondary`: a quiet translucent pill with a hairline.
 * - `ghost`: a text action in the link colour.
 * - `danger`: destructive confirmation.
 * - `drink` and `neutral`: soft tonal pills for quick adds (a glass, a bottle).
 * - `brandSoft`: a soft brand pill for suggestions (coach quick replies).
 * - `brandTonal` and `successTonal`: borderless soft pills for a row's own action (Connect,
 *   and its done state).
 */
export type ButtonVariant =
  | 'primary'
  | 'move'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'drink'
  | 'neutral'
  | 'brandSoft'
  | 'brandTonal'
  | 'successTonal'
  /** On a SpotlightCard: white pill with violet text, and the quiet translucent one. */
  | 'spotlight'
  | 'spotlightTint';
/**
 * `sm` 40, `md` 48, `lg` 56, `player` 64 dp (secondary actions in the workout player) and `hero`
 * 72 dp (the one Log set or Start action, across the thumb zone).
 */
export type ButtonSize = 'sm' | 'md' | 'lg' | 'player' | 'hero';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leadingIcon?: IconName;
  isLoading?: boolean;
  isDisabled?: boolean;
  /** A fuller name for screen readers when the visible label is short ("Glass"). */
  accessibilityLabel?: string;
  /** Extra screen-reader context when the label alone is ambiguous. */
  accessibilityHint?: string;
  testID?: string;
}

const ICON_TONE: Readonly<Record<ButtonVariant, IconTone>> = {
  primary: 'onBrand',
  move: 'onAccent',
  secondary: 'primary',
  ghost: 'brand',
  danger: 'onDanger',
  drink: 'onDrinkSoft',
  neutral: 'secondary',
  brandSoft: 'onBrandSoft',
  brandTonal: 'onBrandSoft',
  successTonal: 'onEatSoft',
  spotlight: 'spotlight',
  spotlightTint: 'onAccent',
};

const LABEL_VARIANT: Readonly<Record<ButtonSize, TextVariant>> = {
  sm: 'labelStrong',
  md: 'calloutStrong',
  lg: 'bodyStrong',
  player: 'bodyLargeStrong',
  hero: 'bodyLargeStrong',
};

const isFilled = (variant: ButtonVariant) =>
  variant === 'primary' || variant === 'move' || variant === 'danger';

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = variant === 'primary' || variant === 'move' ? 'lg' : 'md',
  leadingIcon,
  isLoading = false,
  isDisabled = false,
  accessibilityLabel,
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
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isInactive, busy: isLoading }}
      hitSlop={size === 'sm' ? theme.space.xs : 0}
      style={({ pressed }) => styles.button(variant, size, pressed, isInactive)}
    >
      {isLoading ? (
        <ActivityIndicator
          color={isFilled(variant) ? theme.color.text.onBrand : theme.color.brand.solid}
        />
      ) : (
        <View style={styles.content}>
          {leadingIcon ? (
            <Icon
              name={leadingIcon}
              tone={ICON_TONE[variant]}
              size={isFilled(variant) ? 'button' : size === 'sm' ? 'sm' : 'md'}
              isFilled={isFilled(variant)}
            />
          ) : null}
          {/* On a narrow phone or with large text the label shrinks to fit the button. */}
          <View style={styles.label}>
            <Text
              variant={variant === 'ghost' ? 'calloutStrong' : LABEL_VARIANT[size]}
              tone={labelTone(variant)}
              isFit
            >
              {label}
            </Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const labelTone = (variant: ButtonVariant) => {
  switch (variant) {
    case 'ghost':
      return 'brand';
    case 'secondary':
      return 'primary';
    case 'move':
      return 'onAccent';
    case 'danger':
      return 'onDanger';
    case 'drink':
      return 'onDrinkSoft';
    case 'neutral':
      return 'secondary';
    case 'brandSoft':
    case 'brandTonal':
      return 'onBrandSoft';
    case 'successTonal':
      return 'onEatSoft';
    case 'primary':
      return 'onBrand';
    case 'spotlight':
      return 'spotlight';
    case 'spotlightTint':
      return 'onAccent';
  }
};

const isTonal = (variant: ButtonVariant) =>
  variant === 'brandSoft' || variant === 'brandTonal' || variant === 'successTonal';

/** Pills hug their label: 24 dp for the gradient pill, 20 for quiet ones, 16 for tonal and small. */
const paddingFor = (theme: AppTheme, variant: ButtonVariant, size: ButtonSize): number => {
  if (variant === 'ghost') return theme.space.md;
  if (size === 'sm' || variant === 'drink' || variant === 'neutral' || isTonal(variant))
    return theme.space.lg;
  if (variant === 'secondary' && size === 'md') return theme.space.lg + theme.space.xs;
  return theme.space.xl;
};

const styles = StyleSheet.create((theme) => ({
  button: (variant: ButtonVariant, size: ButtonSize, isPressed: boolean, isInactive: boolean) => {
    const height = {
      sm: theme.size.control.sm,
      md: theme.size.touchMin,
      lg: theme.size.buttonLarge,
      player: theme.size.touchPlayer,
      hero: theme.size.buttonHero,
    }[size];
    const fill = {
      primary: { backgroundImage: theme.color.gradient.brand, boxShadow: theme.color.glow.brand },
      move: { backgroundImage: theme.color.gradient.move, boxShadow: theme.color.glow.move },
      secondary: {
        backgroundColor: isPressed ? theme.color.bg.tintPressed : theme.color.bg.tint,
        borderWidth: theme.size.border.hairline,
        borderColor: theme.color.border.subtle,
      },
      ghost: { backgroundColor: isPressed ? theme.color.brand.soft : 'transparent' },
      danger: { backgroundColor: theme.color.status.danger },
      drink: { backgroundColor: theme.color.accent.drinkSoft },
      neutral: { backgroundColor: isPressed ? theme.color.bg.tintPressed : theme.color.bg.sunken },
      brandSoft: {
        backgroundColor: theme.color.brand.soft,
        borderWidth: theme.size.border.hairline,
        borderColor: theme.color.border.focus,
      },
      brandTonal: { backgroundColor: theme.color.brand.soft },
      successTonal: { backgroundColor: theme.color.status.successSoft },
      spotlight: { backgroundColor: theme.color.spotlight.text },
      spotlightTint: { backgroundColor: theme.color.spotlight.tint },
    }[variant];
    return {
      minHeight: variant === 'ghost' ? theme.size.touchMin : height,
      paddingHorizontal: paddingFor(theme, variant, size),
      borderRadius: theme.radius.full,
      alignItems: 'center',
      justifyContent: 'center',
      ...fill,
      ...(isInactive ? { boxShadow: 'none' } : {}),
      opacity: isInactive ? theme.opacity.disabled : 1,
      transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
    };
  },
  label: { flexShrink: 1, minWidth: 0 },
  content: {
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
}));
