import { useState } from 'react';
import { Animated, View, type LayoutChangeEvent } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { useUnistyles } from 'react-native-unistyles';

import type { RingTone } from '../components/progress-ring';
import { useEntrance } from '../motion/use-entrance';
import { fontFamily } from '../tokens';

export interface LinePoint {
  /** Any increasing x, such as epoch ms. */
  x: number;
  y: number;
}

export interface LineChartProps {
  /** Raw readings, drawn as faint dots. */
  points: readonly LinePoint[];
  /** The smoothed line people should read (same x values). */
  trend?: readonly LinePoint[];
  tone?: RingTone;
  /** Formats the y-axis ticks, e.g. (v) => v.toFixed(1). */
  formatY: (value: number) => string;
  /** Formats the x-axis labels, e.g. a short date. Without it the x axis has no labels. */
  formatX?: (value: number) => string;
  /** The chart in words: range, latest value and change. */
  accessibilityLabel: string;
  size?: 'sm' | 'md';
}

const CHART = {
  dotRadius: 2.5,
  dotOpacity: 0.3,
  lineWidth: 2.5,
  tickFont: 11,
  tickCharWidth: 7,
  /** Room above, beside and below the plot for ticks and labels. */
  pad: { top: 12, end: 8, bottom: 24, start: 14 },
  /** Air above and below the data, as a share of its span. */
  headroom: 0.15,
  xLabels: 4,
  tickOffset: 4,
  baseline: 6,
  /** The soft wash under the trend line, strongest at the line. */
  areaTopOpacity: 0.22,
  /** The latest reading: a ring on the end of the line. */
  endRadius: 5,
  endStroke: 3,
} as const;
const AREA_ID = 'line-chart-area';

type TextAnchor = 'start' | 'middle' | 'end';

/**
 * Centre an x-axis label on its point, unless half its estimated width would
 * spill past the chart's edge: then pin it to that edge so it stays whole.
 */
export function xLabelAnchor(
  x: number,
  label: string,
  width: number,
  charWidth: number = CHART.tickCharWidth,
): { x: number; anchor: TextAnchor } {
  const half = (label.length * charWidth) / 2;
  if (x + half > width) return { x: width, anchor: 'end' };
  if (x - half < 0) return { x: 0, anchor: 'start' };
  return { x, anchor: 'middle' };
}

/** Three round tick values inside [min, max]. */
function niceTicks(min: number, max: number): number[] {
  const raw = (max - min) / 3;
  const magnitude = 10 ** Math.floor(Math.log10(raw || 1));
  const step =
    [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((candidate) => candidate >= raw) ?? raw;
  const first = Math.ceil(min / step) * step;
  return [first, first + step, first + step * 2].filter((tick) => tick <= max);
}

/** Trend chart: faint daily dots, a smoothed line, soft gridlines. The label carries the numbers. */
export function LineChart({
  points,
  trend = [],
  tone = 'brand',
  formatY,
  formatX,
  accessibilityLabel,
  size = 'md',
}: LineChartProps) {
  const { theme } = useUnistyles();
  const [width, setWidth] = useState(0);
  const height = theme.size.chart[size];
  const all = [...points, ...trend];
  const xs = all.map((p) => p.x);
  const ys = all.map((p) => p.y);
  const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
  const span = Math.max(...ys) - Math.min(...ys) || 1;
  const minY = Math.min(...ys) - span * CHART.headroom;
  const maxY = Math.max(...ys) + span * CHART.headroom;
  const ticks = all.length > 0 ? niceTicks(minY, maxY) : [];
  const start =
    Math.max(0, ...ticks.map((tick) => formatY(tick).length)) * CHART.tickCharWidth +
    CHART.pad.start;
  const plotWidth = Math.max(0, width - start - CHART.pad.end);
  const bottom = formatX ? CHART.pad.bottom : CHART.pad.top;
  const plotHeight = height - CHART.pad.top - bottom;
  const scaleX = (x: number) =>
    start + (maxX === minX ? 0.5 : (x - minX) / (maxX - minX)) * plotWidth;
  const scaleY = (y: number) =>
    CHART.pad.top + plotHeight - ((y - minY) / (maxY - minY)) * plotHeight;
  const color =
    tone === 'brand'
      ? theme.color.brand.solid
      : tone === 'success'
        ? theme.color.status.success
        : theme.color.accent[tone];
  const enter = useEntrance();
  const linePath = trend
    .map((p, index) => `${index ? 'L' : 'M'}${scaleX(p.x)},${scaleY(p.y)}`)
    .join('');
  const first = trend[0];
  const last = trend.at(-1);
  const floor = CHART.pad.top + plotHeight;
  const areaPath =
    first && last ? `${linePath}L${scaleX(last.x)},${floor}L${scaleX(first.x)},${floor}Z` : '';
  const xLabelAt = points.filter(
    (_, index) => index % Math.max(1, Math.ceil(points.length / CHART.xLabels)) === 0,
  );

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      testID="line-chart-plot"
      style={{ height }}
      onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
    >
      {width > 0 && all.length > 0 ? (
        <Animated.View style={{ opacity: enter }}>
          <Svg width={width} height={height}>
            <Defs>
              <LinearGradient id={AREA_ID} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={color} stopOpacity={CHART.areaTopOpacity} />
                <Stop offset="1" stopColor={color} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            {ticks.map((tick) => (
              <Line
                key={`g-${tick}`}
                x1={start}
                x2={width - CHART.pad.end}
                y1={scaleY(tick)}
                y2={scaleY(tick)}
                stroke={theme.color.border.soft}
              />
            ))}
            {ticks.map((tick) => (
              <SvgText
                key={`t-${tick}`}
                x={start - CHART.baseline - 2}
                y={scaleY(tick) + CHART.tickOffset}
                textAnchor="end"
                fontSize={CHART.tickFont}
                fontFamily={fontFamily.textRegular}
                fill={theme.color.text.tertiary}
              >
                {formatY(tick)}
              </SvgText>
            ))}
            {formatX
              ? xLabelAt.map((point) => {
                  const label = formatX(point.x);
                  const placed = xLabelAnchor(scaleX(point.x), label, width);
                  return (
                    <SvgText
                      key={`x-${point.x}`}
                      x={placed.x}
                      y={height - CHART.baseline}
                      textAnchor={placed.anchor}
                      fontSize={CHART.tickFont}
                      fontFamily={fontFamily.textRegular}
                      fill={theme.color.text.tertiary}
                    >
                      {label}
                    </SvgText>
                  );
                })
              : null}
            {points.map((point) => (
              <Circle
                key={`p-${point.x}`}
                cx={scaleX(point.x)}
                cy={scaleY(point.y)}
                r={CHART.dotRadius}
                fill={color}
                opacity={CHART.dotOpacity}
              />
            ))}
            {trend.length > 1 ? <Path d={areaPath} fill={`url(#${AREA_ID})`} /> : null}
            {trend.length > 1 ? (
              <Path
                d={linePath}
                fill="none"
                stroke={color}
                strokeWidth={CHART.lineWidth}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ) : null}
            {last && trend.length > 1 ? (
              <Circle
                cx={scaleX(last.x)}
                cy={scaleY(last.y)}
                r={CHART.endRadius}
                fill={theme.color.bg.surface}
                stroke={color}
                strokeWidth={CHART.endStroke}
              />
            ) : null}
          </Svg>
        </Animated.View>
      ) : null}
    </View>
  );
}
