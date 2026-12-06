import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useUnistyles } from 'react-native-unistyles';

import { BRAND_MARK_GRID, BRAND_MARK_PATH } from './brand-mark-path';

/**
 * The Disc mark: a solid disc cut by the pulse line. One shape in one colour, drawn for the violet
 * `brandMark.field`, the same picture as the app icon and the native splash.
 */
export interface BrandMarkProps {
  /** Side of the mark's square box in dp. */
  size: number;
  /** Give one where the mark stands for the logo; without it the mark is hidden from screen readers. */
  accessibilityLabel?: string;
}

export function BrandMark({ size, accessibilityLabel }: BrandMarkProps) {
  const { theme } = useUnistyles();
  return (
    <View
      accessible={Boolean(accessibilityLabel)}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
      accessibilityLabel={accessibilityLabel}
      importantForAccessibility={accessibilityLabel ? 'yes' : 'no-hide-descendants'}
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size} viewBox={`0 0 ${BRAND_MARK_GRID} ${BRAND_MARK_GRID}`}>
        <Path d={BRAND_MARK_PATH} fill={theme.color.brandMark.line} />
      </Svg>
    </View>
  );
}
