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
  /**
   * iOS Settings style: a rounded square in the full colour with a white glyph, for rows in a
   * grouped list. The default is a soft-tinted circle.
   */
  isSolid?: boolean;
}

/** White glyph on the solid square, whatever the tone. */
const SOLID_FOREGROUND: IconTone = 'onAccent';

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
export function IconBadge({
  icon,
  tone = 'brand',
  size = 'md',
  isFilled = false,
  isSolid = false,
}: IconBadgeProps) {
  if (isSolid) {
    return (
      <View style={styles.square(tone)}>
        <Icon name={icon} tone={SOLID_FOREGROUND} size="md" isFilled />
      </View>
    );
  }
  return (
    <View style={styles.badge(tone, size)}>
      <Icon name={icon} tone={FOREGROUND[tone]} size={ICON_SIZE[size]} isFilled={isFilled} />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  square: (tone: IconBadgeTone) => ({
    width: theme.size.settingsIcon,
    height: theme.size.settingsIcon,
    borderRadius: theme.radius.sm,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: {
      neutral: theme.color.text.tertiary,
      brand: theme.color.brand.solid,
      move: theme.color.accent.move,
      eat: theme.color.accent.eat,
      drink: theme.color.accent.drink,
      xp: theme.color.accent.xp,
      xpSolid: theme.color.accent.xp,
      success: theme.color.status.success,
      danger: theme.color.status.danger,
    }[tone],
  }),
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
