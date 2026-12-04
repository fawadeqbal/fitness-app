import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon } from '../primitives/icon';
import type { AppTheme } from '../tokens';

export interface CoachMarkProps {
  /** `sm` 32 dp beside a bubble, `md` 40, `lg` 56 in a header. */
  size?: keyof AppTheme['size']['avatar'];
}

const ICON_SIZE = {
  sm: 'sm',
  md: 'md',
  lg: 'lg',
  xl: 'hero',
  xxl: 'jumbo',
  hero: 'jumbo',
} as const;

/** Max, the coach: a bolt on the brand gradient. Decorative. */
export function CoachMark({ size = 'md' }: CoachMarkProps) {
  return (
    <View style={styles.mark(size)} importantForAccessibility="no-hide-descendants">
      <Icon name="bolt" tone="onBrand" size={ICON_SIZE[size]} isFilled />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  mark: (size: keyof AppTheme['size']['avatar']) => ({
    width: theme.size.avatar[size],
    height: theme.size.avatar[size],
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundImage: theme.color.gradient.brand,
    // The big welcome mark glows, like the primary pill; small marks stay flat.
    boxShadow: size === 'hero' || size === 'xxl' ? theme.color.glow.brand : 'none',
  }),
}));
