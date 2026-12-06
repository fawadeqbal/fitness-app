import { View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import Svg, { Path } from 'react-native-svg';

import type { AppTheme } from '../tokens';
import { ICON_PATHS } from './icon-paths';

/** Material Symbols draw in a 960-unit box whose top edge sits at y = -960. */
const VIEW_BOX = '0 -960 960 960';

/** The app's icon set (Material Symbols Rounded). Add a name in scripts/generate-icons.mjs. */
export type IconName = keyof typeof ICON_PATHS;
export type IconTone =
  | 'spotlight'
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'disabled'
  | 'onBrand'
  | 'inverse'
  | 'onAccent'
  | 'onDanger'
  | 'onBrandSoft'
  | 'onMoveSoft'
  | 'onEatSoft'
  | 'onDrinkSoft'
  | 'onXpSoft'
  | 'brand'
  | 'move'
  | 'eat'
  | 'drink'
  | 'xp'
  | 'onXp'
  | 'success'
  | 'danger'
  | 'warning';

export interface IconProps {
  name: IconName;
  size?: keyof AppTheme['size']['icon'];
  tone?: IconTone;
  /** Filled glyph, for an active tab or a pillar icon beside its number. */
  isFilled?: boolean;
  /** Give a label only when the icon carries meaning on its own; otherwise it is hidden from screen readers. */
  accessibilityLabel?: string;
}

const toneColor = (theme: AppTheme, tone: IconTone): string => {
  switch (tone) {
    case 'spotlight':
      return theme.color.spotlight.solid;
    case 'primary':
    case 'secondary':
    case 'tertiary':
    case 'disabled':
    case 'onBrand':
    case 'inverse':
    case 'onAccent':
      return theme.color.text[tone];
    case 'onDanger':
      return theme.color.status.onDanger;
    case 'onBrandSoft':
      return theme.color.brand.onSoft;
    case 'onMoveSoft':
    case 'onEatSoft':
    case 'onDrinkSoft':
    case 'onXpSoft':
      return theme.color.accent[tone];
    case 'brand':
      return theme.color.brand.solid;
    case 'move':
    case 'eat':
    case 'drink':
    case 'xp':
      return theme.color.accent[tone];
    case 'onXp':
      return theme.color.accent.onXp;
    case 'success':
    case 'danger':
    case 'warning':
      return theme.color.status[tone];
  }
};

export function Icon({
  name,
  size = 'lg',
  tone = 'primary',
  isFilled = false,
  accessibilityLabel,
}: IconProps) {
  const { theme } = useUnistyles();
  const side = theme.size.icon[size];
  const paths = ICON_PATHS[name];
  const glyph = (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={side} height={side} viewBox={VIEW_BOX}>
        <Path d={isFilled ? paths.filled : paths.outline} fill={toneColor(theme, tone)} />
      </Svg>
    </View>
  );
  if (accessibilityLabel === undefined) return glyph;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      {glyph}
    </View>
  );
}
