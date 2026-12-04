import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName, type IconTone } from '../primitives/icon';
import type { AppTheme } from '../tokens';

export type IconBadgeTone =
  'neutral' | 'brand' | 'move' | 'eat' | 'drink' | 'xp' | 'xpSolid' | 'success' | 'danger';

export interface IconBadgeProps {
  icon: IconName;
  tone?: IconBadgeTone;
  /** Circle diameter: the avatar sizes (32, 40, 56, 96 dp). */
  size?: keyof AppTheme['size']['avatar'];
  isFilled?: boolean;
}

const FOREGROUND: Readonly<Record<IconBadgeTone, IconTone>> = {
  neutral: 'secondary',
  brand: 'onBrandSoft',
  move: 'onMoveSoft',
  eat: 'onEatSoft',
  drink: 'onDrinkSoft',
  xp: 'onXpSoft',
  xpSolid: 'onXp',
  success: 'onEatSoft',
  danger: 'danger',
};

const ICON_SIZE = {
  sm: 'sm',
  md: 'md',
  lg: 'lg',
  xl: 'hero',
  xxl: 'jumbo',
  hero: 'jumbo',
} as const;

/** A soft-tinted circle holding one icon, beside a title (meal, badge, done state). Decorative. */
export function IconBadge({ icon, tone = 'brand', size = 'md', isFilled = false }: IconBadgeProps) {
  return (
    <View style={styles.badge(tone, size)}>
      <Icon name={icon} tone={FOREGROUND[tone]} size={ICON_SIZE[size]} isFilled={isFilled} />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  badge: (tone: IconBadgeTone, size: keyof AppTheme['size']['avatar']) => ({
    width: theme.size.avatar[size],
    height: theme.size.avatar[size],
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: {
      neutral: theme.color.bg.sunken,
      brand: theme.color.brand.soft,
      move: theme.color.accent.moveSoft,
      eat: theme.color.accent.eatSoft,
      drink: theme.color.accent.drinkSoft,
      xp: theme.color.accent.xpSoft,
      xpSolid: theme.color.accent.xp,
      success: theme.color.status.successSoft,
      danger: theme.color.status.dangerSoft,
    }[tone],
    backgroundImage: tone === 'xpSolid' ? theme.color.gradient.xp : undefined,
  }),
}));
