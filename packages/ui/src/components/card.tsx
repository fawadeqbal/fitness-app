import type { ReactNode } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

export type CardVariant = 'elevated' | 'outlined' | 'move' | 'eat' | 'drink' | 'brand';

export interface CardProps {
  /** `move`, `eat`, `drink` and `brand` tint the card with that pillar's soft colour. */
  variant?: CardVariant;
  /** `none` for cards whose content runs to the edges (a tinted header, a list). */
  padding?: 'none' | 'md' | 'lg';
  children: ReactNode;
  accessibilityLabel?: string;
  testID?: string;
}

/** Surface card: 20 dp continuous corners, a soft hairline and a soft shadow (light). */
export function Card({
  variant = 'elevated',
  padding = 'lg',
  children,
  accessibilityLabel,
  testID,
}: CardProps) {
  return (
    <View
      testID={testID}
      style={styles.card(variant, padding)}
      accessible={accessibilityLabel !== undefined}
      accessibilityLabel={accessibilityLabel}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  card: (variant: CardVariant, padding: NonNullable<CardProps['padding']>) => {
    const tint = {
      elevated: theme.color.bg.surface,
      outlined: theme.color.bg.surface,
      move: theme.color.accent.moveSoft,
      eat: theme.color.accent.eatSoft,
      drink: theme.color.accent.drinkSoft,
      brand: theme.color.brand.soft,
    }[variant];
    const isSurface = variant === 'elevated' || variant === 'outlined';
    return {
      backgroundColor: tint,
      borderRadius: theme.radius.card,
      borderCurve: 'continuous',
      padding: padding === 'none' ? 0 : padding === 'md' ? theme.space.md : theme.space.lg,
      gap: theme.space.md,
      overflow: 'hidden',
      borderWidth: isSurface ? theme.size.border.hairline : 0,
      borderColor: theme.color.border.soft,
      boxShadow: variant === 'elevated' ? theme.elevation[1] : theme.elevation[0],
    };
  },
}));
