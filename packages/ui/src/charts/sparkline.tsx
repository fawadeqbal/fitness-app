import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useUnistyles } from 'react-native-unistyles';

import type { RingTone } from '../components/progress-ring';
import type { AppTheme } from '../tokens';

export interface SparklineProps {
  /** Oldest first; the last value is today and drawn at full strength. null is a day with no data. */
  values: readonly (number | null)[];
  /** `bars` for daily totals (steps, kcal), `line` for readings that drift (weight, pulse). */
  kind?: 'bars' | 'line';
  tone?: RingTone;
  testID?: string;
}

/** Past days are drawn softer so today stands out, as in Apple Health's summary tiles. */
const PAST_OPACITY = 0.35;
const BAR_GAP = 3;
const BAR_RADIUS = 2;
const LINE_WIDTH = 2;
const DOT_RADIUS = 3;
/** Keeps the line and its end dot inside the box. */
const INSET = 4;

const toneColor = (theme: AppTheme, tone: RingTone): string =>
  tone === 'brand'
    ? theme.color.brand.solid
    : tone === 'success'
      ? theme.color.status.success
      : theme.color.accent[tone];

/**
 * A tiny 7-day chart for the corner of a tile. Decorative: the tile already says the number and
 * its change in words, so screen readers skip it.
 */
export function Sparkline({ values, kind = 'bars', tone = 'brand', testID }: SparklineProps) {
  const { theme } = useUnistyles();
  const { width, height } = theme.size.sparkline;
  const color = toneColor(theme, tone);
  const known = values.filter((value): value is number => value !== null && value > 0);
  if (known.length === 0) return null;
  const max = Math.max(...known);
  const min = Math.min(...known);
  return (
    <View
      testID={testID}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      pointerEvents="none"
    >
      <Svg width={width} height={height}>
        {kind === 'bars'
          ? bars(values, width, height, max, color)
          : line(values, width, height, min, max, color)}
      </Svg>
    </View>
  );
}

function bars(
  values: readonly (number | null)[],
  width: number,
  height: number,
  max: number,
  color: string,
) {
  const slot = width / values.length;
  return values.map((value, index) => {
    const barHeight = value && value > 0 ? Math.max(BAR_RADIUS * 2, (value / max) * height) : 0;
    return barHeight > 0 ? (
      <Rect
        key={index}
        x={index * slot + BAR_GAP / 2}
        y={height - barHeight}
        width={slot - BAR_GAP}
        height={barHeight}
        rx={BAR_RADIUS}
        fill={color}
        opacity={index === values.length - 1 ? 1 : PAST_OPACITY}
      />
    ) : null;
  });
}

function line(
  values: readonly (number | null)[],
  width: number,
  height: number,
  min: number,
  max: number,
  color: string,
) {
  const span = max - min || 1;
  const step = (width - INSET * 2) / Math.max(1, values.length - 1);
  const points = values.flatMap((value, index) =>
    value !== null && value > 0
      ? [
          {
            x: INSET + index * step,
            y: height - INSET - ((value - min) / span) * (height - INSET * 2),
          },
        ]
      : [],
  );
  const last = points.at(-1);
  const path = points.map((point, index) => `${index ? 'L' : 'M'}${point.x},${point.y}`).join('');
  return (
    <>
      {points.length > 1 ? (
        <Path
          d={path}
          stroke={color}
          strokeWidth={LINE_WIDTH}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ) : null}
      {last ? <Circle cx={last.x} cy={last.y} r={DOT_RADIUS} fill={color} /> : null}
    </>
  );
}
