import { View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import { useUnistyles } from 'react-native-unistyles';

export interface WaterGlassProps {
  /** 0 to 1; values outside are clamped. */
  progress: number;
}

/** Glass outline and fill geometry, in a 80 x 120 box. */
const GLASS = {
  viewBox: '0 0 80 120',
  width: 72,
  height: 108,
  outline: 'M10,10 L70,10 L62,112 L18,112 Z',
  top: 12,
  depth: 96,
  stroke: 3,
  fillOpacity: 0.85,
} as const;

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

/** A glass that fills as you drink. Decorative: the numbers beside it carry the meaning. */
export function WaterGlass({ progress }: WaterGlassProps) {
  const { theme } = useUnistyles();
  const level = GLASS.top + (1 - clamp01(progress)) * GLASS.depth;
  const wave = `M0,${level} q10,-5 20,0 t20,0 t20,0 t20,0 v6 h-80 z`;
  return (
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Svg width={GLASS.width} height={GLASS.height} viewBox={GLASS.viewBox}>
        <Defs>
          <ClipPath id="water-glass">
            <Path d={GLASS.outline} />
          </ClipPath>
        </Defs>
        <G clipPath="url(#water-glass)">
          <Rect
            x={0}
            y={level}
            width={80}
            height={120}
            fill={theme.color.accent.drink}
            opacity={GLASS.fillOpacity}
          />
          <Path d={wave} fill={theme.color.accent.drink} />
        </G>
        <Path
          d={GLASS.outline}
          fill="none"
          stroke={theme.color.border.strong}
          strokeWidth={GLASS.stroke}
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}
