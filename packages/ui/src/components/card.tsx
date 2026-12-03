import type { ReactNode } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

export type CardVariant = 'elevated' | 'outlined' | 'move' | 'eat' | 'drink' | 'brand';

export interface CardProps {
  /** `move`, `eat`, `drink` and `brand` tint the card with that pillar's soft colour. */
  variant?: CardVariant;
  children: ReactNode;
  accessibilityLabel?: string;
  testID?: string;
}

export function Card({ variant = 'elevated', children, accessibilityLabel, testID }: CardProps) {
  return (
    <View
      testID={testID}
      style={styles.card(variant)}
      accessible={accessibilityLabel !== undefined}
      accessibilityLabel={accessibilityLabel}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  card: (variant: CardVariant) => {
    const tint = {
      elevated: theme.color.bg.surface,
      outlined: theme.color.bg.surface,
      move: theme.color.accent.moveSoft,
      eat: theme.color.accent.eatSoft,
      drink: theme.color.accent.drinkSoft,
      brand: theme.color.brand.soft,
    }[variant];
    return {
      backgroundColor: tint,
      borderRadius: theme.radius.lg,
      padding: theme.space.lg,
      gap: theme.space.md,
      borderWidth: variant === 'outlined' ? theme.size.border.hairline : 0,
      borderColor: theme.color.border.subtle,
      boxShadow: variant === 'elevated' ? theme.elevation[1] : theme.elevation[0],
    };
  },
}));
