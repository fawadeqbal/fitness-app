import type { ReactElement } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { useUnistyles } from 'react-native-unistyles';

import type { AppTheme } from '../tokens';

/**
 * Small drawn scenes for empty states and celebrations. Built only from theme colours, so light
 * and dark themes swap them for free. Decorative: hidden from screen readers (the text beside
 * them says everything).
 */
export type IllustrationName = 'plate' | 'scale' | 'calendar' | 'search' | 'medal';

export interface IllustrationProps {
  name: IllustrationName;
  /** `md` for empty states and cards, `hero` for full-screen moments. Height follows the shape. */
  size?: 'md' | 'hero';
}

const BOX = { width: 150, height: 96 } as const;
const OUTLINE = 2.5;

type Draw = (theme: AppTheme) => ReactElement;

const DRAWINGS: Readonly<Record<IllustrationName, Draw>> = {
  plate: (theme) => (
    <G>
      <Ellipse cx={75} cy={88} rx={58} ry={6} fill={theme.color.bg.sunken} />
      <Circle
        cx={75}
        cy={50}
        r={34}
        fill={theme.color.bg.surface}
        stroke={theme.color.border.strong}
        strokeWidth={OUTLINE}
      />
      <Circle cx={75} cy={50} r={24} fill={theme.color.accent.eatSoft} />
      <Path
        d="M62 52 q6 -12 14 -4 q6 -10 12 2"
        fill="none"
        stroke={theme.color.accent.eat}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <Circle cx={70} cy={58} r={4} fill={theme.color.accent.move} />
      <Circle cx={83} cy={60} r={3} fill={theme.color.accent.xp} />
      <Path
        d="M26 22 v26 M22 22 v10 M30 22 v10 M22 32 q4 6 8 0"
        fill="none"
        stroke={theme.color.border.strong}
        strokeWidth={OUTLINE}
        strokeLinecap="round"
      />
      <Path
        d="M124 22 q8 10 0 24 v28"
        fill="none"
        stroke={theme.color.border.strong}
        strokeWidth={OUTLINE}
        strokeLinecap="round"
      />
    </G>
  ),
  scale: (theme) => (
    <G>
      <Path
        d="M10 70 C40 66 50 50 75 48 S115 36 140 30"
        fill="none"
        stroke={theme.color.accent.eatSoft}
        strokeWidth={10}
        strokeLinecap="round"
      />
      <Path
        d="M10 70 C40 66 50 50 75 48 S115 36 140 30"
        fill="none"
        stroke={theme.color.accent.eat}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray="2 7"
      />
      <Rect
        x={48}
        y={40}
        width={54}
        height={44}
        rx={12}
        fill={theme.color.bg.surface}
        stroke={theme.color.border.strong}
        strokeWidth={OUTLINE}
      />
      <Rect x={58} y={48} width={34} height={14} rx={5} fill={theme.color.accent.eatSoft} />
      <Path
        d="M75 62 l6 -8"
        stroke={theme.color.accent.eat}
        strokeWidth={OUTLINE}
        strokeLinecap="round"
      />
    </G>
  ),
  calendar: (theme) => (
    <G>
      <Ellipse cx={75} cy={88} rx={50} ry={5} fill={theme.color.bg.sunken} />
      <Rect
        x={38}
        y={14}
        width={74}
        height={68}
        rx={12}
        fill={theme.color.bg.surface}
        stroke={theme.color.border.strong}
        strokeWidth={OUTLINE}
      />
      <Path d="M38 34 H112" stroke={theme.color.border.strong} strokeWidth={OUTLINE} />
      <Path
        d="M56 8 v12 M94 8 v12"
        stroke={theme.color.border.strong}
        strokeWidth={OUTLINE}
        strokeLinecap="round"
      />
      <Circle cx={57} cy={50} r={6} fill={theme.color.brand.soft} />
      <Circle cx={75} cy={50} r={6} fill={theme.color.brand.solid} />
      <Circle cx={93} cy={50} r={6} fill={theme.color.brand.soft} />
      <Circle cx={57} cy={68} r={6} fill={theme.color.brand.solid} />
      <Circle cx={75} cy={68} r={6} fill={theme.color.brand.soft} />
      <Path d="M120 20 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill={theme.color.accent.xp} />
    </G>
  ),
  search: (theme) => (
    <G>
      <Ellipse cx={75} cy={88} rx={46} ry={5} fill={theme.color.bg.sunken} />
      <Circle
        cx={68}
        cy={44}
        r={26}
        fill={theme.color.brand.soft}
        stroke={theme.color.border.strong}
        strokeWidth={OUTLINE}
      />
      <Path
        d="M87 63 L106 82"
        stroke={theme.color.border.strong}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <Path
        d="M58 38 q10 -10 20 0"
        fill="none"
        stroke={theme.color.brand.solid}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </G>
  ),
  medal: (theme) => (
    <G>
      <Circle cx={75} cy={56} r={44} fill={theme.color.accent.xpSoft} />
      <Path d="M58 4 L66 34 H84 L92 4 Z" fill={theme.color.brand.solid} />
      <Path d="M67 4 L75 24 L83 4 Z" fill={theme.color.brand.soft} />
      <Circle cx={75} cy={60} r={30} fill={theme.color.accent.xp} />
      <Circle cx={75} cy={60} r={22} fill="none" stroke={theme.color.bg.surface} strokeWidth={2} />
      <Path
        d="M75 46 l4.5 9 10 1.4 -7.2 7 1.7 9.9 -9 -4.7 -9 4.7 1.7 -9.9 -7.2 -7 10 -1.4z"
        fill={theme.color.bg.surface}
      />
    </G>
  ),
};

/** One of the app's drawn scenes, at a token size. */
export function Illustration({ name, size = 'md' }: IllustrationProps) {
  const { theme } = useUnistyles();
  const width = theme.size.illustration[size];
  const height = (width * BOX.height) / BOX.width;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID={`illustration-${name}`}
    >
      <Svg width={width} height={height} viewBox={`0 0 ${BOX.width} ${BOX.height}`}>
        {DRAWINGS[name](theme)}
      </Svg>
    </View>
  );
}
