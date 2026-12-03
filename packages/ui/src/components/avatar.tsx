import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';
import type { AppTheme } from '../tokens';

export interface AvatarProps {
  /** Initials come from the first two words; the hue from the whole name, so a person keeps one colour. */
  name: string;
  size?: keyof AppTheme['size']['avatar'];
  /** A brand ring, for the signed-in person's own avatar. */
  hasRing?: boolean;
}

type Hue = 'brand' | 'move' | 'eat' | 'drink' | 'xp';
const HUES: readonly Hue[] = ['brand', 'move', 'eat', 'drink', 'xp'];

const initialsOf = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase();

const hueOf = (name: string): Hue =>
  HUES[[...name].reduce((sum, ch) => sum + (ch.codePointAt(0) ?? 0), 0) % HUES.length] ?? 'brand';

const TONE = {
  brand: 'onBrandSoft',
  move: 'onMoveSoft',
  eat: 'onEatSoft',
  drink: 'onDrinkSoft',
  xp: 'onXpSoft',
} as const;

/** Initials avatar. Decorative: the control around it carries the label. */
export function Avatar({ name, size = 'md', hasRing = false }: AvatarProps) {
  const hue = hueOf(name);
  return (
    <View style={styles.ring(hasRing)} importantForAccessibility="no-hide-descendants">
      <View style={styles.circle(size, hue)}>
        <Text variant={size === 'sm' ? 'captionStrong' : 'labelStrong'} tone={TONE[hue]}>
          {initialsOf(name)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  ring: (hasRing: boolean) => ({
    padding: hasRing ? theme.space.xxs : 0,
    borderRadius: theme.radius.full,
    borderWidth: hasRing ? theme.size.border.thick : 0,
    borderColor: theme.color.brand.solid,
  }),
  circle: (size: keyof AppTheme['size']['avatar'], hue: Hue) => ({
    width: theme.size.avatar[size],
    height: theme.size.avatar[size],
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: {
      brand: theme.color.brand.soft,
      move: theme.color.accent.moveSoft,
      eat: theme.color.accent.eatSoft,
      drink: theme.color.accent.drinkSoft,
      xp: theme.color.accent.xpSoft,
    }[hue],
  }),
}));
