import { View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Text } from '../primitives/text';
import type { AppTheme } from '../tokens';
import {
  BODY_FRAME,
  BODY_VIEWBOX,
  MUSCLE_SHAPES,
  type BodyMuscle,
  type BodySide,
} from './body-shapes';

export type HeatLevel = 0 | 1 | 2 | 3 | 4;

export type BodyMapMode =
  | { kind: 'heat'; levels: Partial<Record<BodyMuscle, HeatLevel>> }
  | { kind: 'highlight'; primary: readonly BodyMuscle[]; secondary: readonly BodyMuscle[] }
  | { kind: 'select'; selected: BodyMuscle | undefined }
  /** Library: this week's heat, with the tapped area's muscles in brand and ringed. */
  | {
      kind: 'area';
      levels: Partial<Record<BodyMuscle, HeatLevel>>;
      selected: readonly BodyMuscle[];
    }
  /** Onboarding: muscles to focus on (brand) and sore or injured ones (warning). */
  | { kind: 'mark'; focus: readonly BodyMuscle[]; avoid: readonly BodyMuscle[] };

export interface BodyMapProps {
  side: BodySide;
  mode: BodyMapMode;
  size?: 'xs' | 'card' | 'sm' | 'md' | 'lg';
  /** Tapping a muscle. Callers must also offer a list of muscles: the screen-reader path. */
  onSelect?: (muscle: BodyMuscle) => void;
  /** Describes what the figure shows, e.g. "Front view. Trained this week: chest, quads". */
  accessibilityLabel: string;
}

const FRAME_OPACITY = 0.7;
const OUTLINE_WIDTH = 1.5;
/** The ring around a selected area: the selection never relies on colour alone. */
const RING_WIDTH = 3;
const MIRROR = `matrix(-1 0 0 1 ${BODY_VIEWBOX.width} 0)`;

const fillFor = (theme: AppTheme, muscle: BodyMuscle, mode: BodyMapMode): string => {
  switch (mode.kind) {
    case 'heat':
      return theme.color.heat[mode.levels[muscle] ?? 0];
    case 'highlight':
      if (mode.primary.includes(muscle)) return theme.color.accent.move;
      return mode.secondary.includes(muscle) ? theme.color.heat[2] : theme.color.heat[0];
    case 'select':
      return mode.selected === muscle ? theme.color.brand.solid : theme.color.heat[0];
    case 'area':
      return mode.selected.includes(muscle)
        ? theme.color.brand.solid
        : theme.color.heat[mode.levels[muscle] ?? 0];
    case 'mark':
      if (mode.focus.includes(muscle)) return theme.color.brand.solid;
      return mode.avoid.includes(muscle) ? theme.color.status.warning : theme.color.heat[0];
  }
};

/** Front or back muscle map: heat (trained this week), highlight (an exercise) or select (explore). */
export function BodyMap({ side, mode, size = 'lg', onSelect, accessibilityLabel }: BodyMapProps) {
  const { theme } = useUnistyles();
  const height = theme.size.bodyMap[size];
  const width = (height * BODY_VIEWBOX.width) / BODY_VIEWBOX.height;
  const shapes = MUSCLE_SHAPES[side];
  return (
    <View
      style={styles.box}
      accessible={!onSelect}
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
    >
      <Svg
        width={width}
        height={height}
        viewBox={`0 0 ${BODY_VIEWBOX.width} ${BODY_VIEWBOX.height}`}
      >
        <Path d={BODY_FRAME} fill={theme.color.heat[0]} opacity={FRAME_OPACITY} />
        {(Object.keys(shapes) as BodyMuscle[]).map((muscle) => {
          const fill = fillFor(theme, muscle, mode);
          const isRinged = mode.kind === 'area' && mode.selected.includes(muscle);
          const stroke = isRinged ? theme.color.brand.solidPressed : theme.color.bg.surface;
          const strokeWidth = isRinged ? RING_WIDTH : OUTLINE_WIDTH;
          return (
            <G
              key={muscle}
              testID={`muscle-${muscle}`}
              {...(onSelect ? { onPress: () => onSelect(muscle) } : {})}
            >
              {(shapes[muscle] ?? []).map((d) => (
                <G key={d}>
                  <Path d={d} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
                  <Path
                    d={d}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    transform={MIRROR}
                  />
                </G>
              ))}
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

export interface HeatLegendProps {
  /** Five words, from "Not yet" to "Max": the map never relies on colour alone. */
  labels: readonly [string, string, string, string, string];
}

export function HeatLegend({ labels }: HeatLegendProps) {
  return (
    <View style={styles.legend}>
      {labels.map((label, level) => (
        <View key={label} style={styles.legendItem}>
          <View style={styles.swatch(level as HeatLevel)} />
          <Text variant="caption" tone="secondary">
            {label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  box: { alignItems: 'center' },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: theme.space.md,
    rowGap: theme.space.xs,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xs },
  swatch: (level: HeatLevel) => ({
    width: theme.space.md,
    height: theme.space.md,
    borderRadius: theme.radius.sm / 2,
    backgroundColor: theme.color.heat[level],
  }),
}));
