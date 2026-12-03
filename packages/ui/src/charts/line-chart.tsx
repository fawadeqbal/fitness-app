import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Polyline } from 'react-native-svg';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Text } from '../primitives/text';
import type { RingTone } from '../components/progress-ring';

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
  /** Formats the min and max labels, e.g. (v) => `${v} kg`. */
  formatY: (value: number) => string;
  /** The chart in words: range, latest value and change. */
  accessibilityLabel: string;
  size?: 'sm' | 'md';
}

const DOT_RADIUS = 3;
const DOT_OPACITY = 0.35;
const LINE_WIDTH = 3;

/** Line chart for trends. A graphic: the label carries the numbers for screen readers. */
export function LineChart({
  points,
  trend = [],
  tone = 'brand',
  formatY,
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
  const [minY, maxY] = [Math.min(...ys), Math.max(...ys)];
  const pad = DOT_RADIUS + LINE_WIDTH;
  const scaleX = (x: number) =>
    pad + (maxX === minX ? 0.5 : (x - minX) / (maxX - minX)) * (width - 2 * pad);
  const scaleY = (y: number) =>
    pad + (maxY === minY ? 0.5 : 1 - (y - minY) / (maxY - minY)) * (height - 2 * pad);
  const color =
    tone === 'brand'
      ? theme.color.brand.solid
      : tone === 'success'
        ? theme.color.status.success
        : theme.color.accent[tone];

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <View style={styles.labels} importantForAccessibility="no-hide-descendants">
        <Text variant="caption" tone="secondary">
          {all.length > 0 ? formatY(maxY) : ''}
        </Text>
      </View>
      <View
        testID="line-chart-plot"
        style={styles.plot(height)}
        onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
      >
        {width > 0 && all.length > 0 ? (
          <Svg width={width} height={height}>
            {points.map((point) => (
              <Circle
                key={`p-${point.x}`}
                cx={scaleX(point.x)}
                cy={scaleY(point.y)}
                r={DOT_RADIUS}
                fill={color}
                opacity={DOT_OPACITY}
              />
            ))}
            {trend.length > 1 ? (
              <Polyline
                points={trend.map((p) => `${scaleX(p.x)},${scaleY(p.y)}`).join(' ')}
                fill="none"
                stroke={color}
                strokeWidth={LINE_WIDTH}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ) : null}
          </Svg>
        ) : null}
      </View>
      <View style={styles.labels} importantForAccessibility="no-hide-descendants">
        <Text variant="caption" tone="secondary">
          {all.length > 0 ? formatY(minY) : ''}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  plot: (height: number) => ({
    height,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.color.bg.sunken,
  }),
  labels: { paddingVertical: theme.space.xxs },
}));
