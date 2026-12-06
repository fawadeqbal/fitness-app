import type { ReactNode } from 'react';
import { Animated, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import type { RingTone } from '../components/progress-ring';
import { useEntrance } from '../motion/use-entrance';
import type { AppTheme } from '../tokens';

export interface ArcGaugeProps {
  /** 0 to 1; above 1 shows a full arc. */
  progress: number;
  tone: RingTone;
  /** Width of the half circle in dp (height is half of this plus the stroke). Defaults to the gauge token. */
  diameter?: number;
  strokeWidth?: number;
  /** The arc in words (eaten against goal). The children carry their own text and labels. */
  accessibilityLabel: string;
  /** Sits inside the arc, on the baseline: usually the big number. */
  children?: ReactNode;
}

const TRACK_OPACITY = 0.16;
const ENTER_SCALE = [0.94, 1];

const toneColor = (theme: AppTheme, tone: RingTone): string =>
  tone === 'brand'
    ? theme.color.brand.solid
    : tone === 'success'
      ? theme.color.status.success
      : theme.color.accent[tone];

/** A half-circle gauge, e.g. calories eaten against the day's target, with the number inside. */
export function ArcGauge({
  progress,
  tone,
  diameter: diameterProp,
  strokeWidth: strokeWidthProp,
  accessibilityLabel,
  children,
}: ArcGaugeProps) {
  const { theme } = useUnistyles();
  const enter = useEntrance();
  const diameter = diameterProp ?? theme.size.gauge.diameter;
  const strokeWidth = strokeWidthProp ?? theme.size.gauge.stroke;
  const radius = (diameter - strokeWidth) / 2;
  const baseline = radius + strokeWidth / 2;
  const height = baseline + strokeWidth / 2;
  const arc = `M${strokeWidth / 2},${baseline} A${radius},${radius} 0 0 1 ${diameter - strokeWidth / 2},${baseline}`;
  const length = Math.PI * radius;
  const share = Math.min(1, Math.max(0, progress));
  const color = toneColor(theme, tone);
  return (
    <View style={styles.box(diameter, height)}>
      <Animated.View
        accessible
        accessibilityRole="image"
        accessibilityLabel={accessibilityLabel}
        style={{
          opacity: enter,
          transform: [
            { scale: enter.interpolate({ inputRange: [0, 1], outputRange: ENTER_SCALE }) },
          ],
        }}
      >
        <Svg width={diameter} height={height}>
          <Path
            d={arc}
            stroke={color}
            strokeOpacity={TRACK_OPACITY}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
          />
          {share > 0 ? (
            <Path
              d={arc}
              stroke={color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={`${length * share} ${length}`}
            />
          ) : null}
        </Svg>
      </Animated.View>
      {children ? <View style={styles.centre(strokeWidth)}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: (width: number, height: number) => ({ width, height }),
  centre: (strokeWidth: number) => ({
    position: 'absolute',
    start: strokeWidth,
    end: strokeWidth,
    bottom: 0,
    alignItems: 'center',
  }),
});
