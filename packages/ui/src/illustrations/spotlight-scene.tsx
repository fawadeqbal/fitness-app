import type { ReactElement } from 'react';
import { I18nManager, StyleSheet as RNStyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';
import { useUnistyles } from 'react-native-unistyles';

import type { AppTheme } from '../tokens';

/**
 * Full-bleed backdrops for the violet spotlight card. Same colours in both themes, like the card.
 * `rest`: a calm night, moon and low hills along the bottom edge. `done`: sparkles round a glow.
 * `glow`: a light spot behind the card's art (today's muscles). Decorative only.
 */
export type SpotlightSceneName = 'rest' | 'done' | 'glow';

const VIEW = { width: 360, height: 160 } as const;
const GLOW_ID = 'spotlight-glow';
/** Right-to-left layouts put the scene on the start side's mirror: the bottom-left corner. */
const MIRROR = { transform: [{ scaleX: -1 }] };

const sparkle = (x: number, y: number, r: number) =>
  `M${x} ${y - r} l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3} -${r * 0.7} ${r * 0.3} -${r * 0.3} ${r * 0.7} -${r * 0.3} -${r * 0.7} -${r * 0.7} -${r * 0.3} ${r * 0.7} -${r * 0.3}z`;

const glow = (theme: AppTheme, cx: number, cy: number, r: number) => (
  <G>
    <Defs>
      <RadialGradient id={GLOW_ID} cx="50%" cy="50%" r="50%">
        <Stop offset="0" stopColor={theme.color.brandMark.tracerCore} stopOpacity={0.9} />
        <Stop offset="1" stopColor={theme.color.brandMark.tracerCore} stopOpacity={0} />
      </RadialGradient>
    </Defs>
    <Circle cx={cx} cy={cy} r={r} fill={`url(#${GLOW_ID})`} />
  </G>
);

const SCENES: Readonly<Record<SpotlightSceneName, (theme: AppTheme) => ReactElement>> = {
  glow: (theme) => glow(theme, 290, 80, 110),
  done: (theme) => (
    <G>
      {glow(theme, 300, 70, 100)}
      <Path d={sparkle(262, 30, 9)} fill={theme.color.brandMark.spark} />
      <Path d={sparkle(336, 52, 6)} fill={theme.color.brandMark.sparkSoft} />
      <Path d={sparkle(304, 130, 7)} fill={theme.color.brandMark.spark} />
      <Circle cx={240} cy={110} r={3} fill={theme.color.brandMark.eat} />
      <Circle cx={344} cy={118} r={3} fill={theme.color.brandMark.move} />
      <Circle cx={284} cy={78} r={2.5} fill={theme.color.brandMark.drink} />
    </G>
  ),
  rest: (theme) => (
    <G>
      <Circle cx={318} cy={34} r={18} fill={theme.color.brandMark.sparkSoft} />
      <Circle cx={327} cy={28} r={16} fill={theme.color.brandMark.field} />
      <G fill={theme.color.brandMark.onField}>
        <Circle cx={262} cy={22} r={1.6} />
        <Circle cx={286} cy={56} r={1.2} />
        <Circle cx={346} cy={72} r={1.4} />
        <Circle cx={230} cy={44} r={1} />
      </G>
      <Path d="M0 150 Q90 128 180 144 T360 134 V160 H0Z" fill={theme.color.spotlight.tint} />
      <Path d="M140 160 Q230 138 300 150 T360 146 V160Z" fill={theme.color.spotlight.tint} />
    </G>
  ),
};

/** Fills its parent behind the card's content, anchored to the bottom end corner. */
export function SpotlightScene({ name }: { name: SpotlightSceneName }) {
  const { theme } = useUnistyles();
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[RNStyleSheet.absoluteFill, I18nManager.isRTL ? MIRROR : null]}
      testID={`spotlight-scene-${name}`}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        preserveAspectRatio="xMaxYMax slice"
      >
        {SCENES[name](theme)}
      </Svg>
    </View>
  );
}
