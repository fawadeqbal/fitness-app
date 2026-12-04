import { useState } from 'react';
import {
  View,
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Text } from '../primitives/text';

export interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  /** Shown small after the number ("cm"). */
  unit?: string;
  /** Whole units by default. */
  step?: number;
  onChange: (value: number) => void;
  testID?: string;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Maps a touch position on the track to a stepped value. Exported for tests. */
export const valueAt = (
  x: number,
  width: number,
  range: Pick<SliderProps, 'min' | 'max'> & { step: number; isRtl: boolean },
): number => {
  if (width <= 0) return range.min;
  const ratio = clamp(x / width, 0, 1);
  const fromStart = range.isRtl ? 1 - ratio : ratio;
  const raw = range.min + fromStart * (range.max - range.min);
  return clamp(
    Math.round((raw - range.min) / range.step) * range.step + range.min,
    range.min,
    range.max,
  );
};

/**
 * Label and live value on one line, a draggable track below: quick for a rough value, and
 * the track jumps to a tap. Screen readers get an adjustable control (swipe up or down to
 * change it by one step), so nobody has to drag.
 */
export function Slider({ label, value, min, max, unit, step = 1, onChange, testID }: SliderProps) {
  const { rt } = useUnistyles();
  const [width, setWidth] = useState(0);

  const emit = (event: GestureResponderEvent) => {
    const next = valueAt(event.nativeEvent.locationX, width, { min, max, step, isRtl: rt.rtl });
    if (next !== value) onChange(next);
  };

  const onAction = (event: AccessibilityActionEvent) => {
    const delta = event.nativeEvent.actionName === 'increment' ? step : -step;
    const next = clamp(value + delta, min, max);
    if (next !== value) onChange(next);
  };

  const ratio = max > min ? (clamp(value, min, max) - min) / (max - min) : 0;
  const spoken = unit ? `${value} ${unit}` : String(value);
  return (
    <View style={styles.root}>
      <View style={styles.header} importantForAccessibility="no-hide-descendants">
        <Text variant="label" tone="secondary">
          {label}
        </Text>
        <View style={styles.readout}>
          <Text variant="numericDisplay">{String(value)}</Text>
          {unit ? (
            <Text variant="labelStrong" tone="tertiary">
              {unit}
            </Text>
          ) : null}
        </View>
      </View>
      <View
        testID={testID}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min, max, now: value, text: spoken }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={onAction}
        onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
        style={styles.hitArea}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        // Once dragging, keep the gesture: the screen must not scroll away under the thumb.
        onResponderTerminationRequest={() => false}
        onResponderGrant={emit}
        onResponderMove={emit}
      >
        <View style={styles.track} pointerEvents="none">
          <View style={styles.fill(ratio)} />
          <View style={styles.thumb(ratio)} />
        </View>
      </View>
    </View>
  );
}

const PERCENT = 100;

const styles = StyleSheet.create((theme) => ({
  root: { gap: theme.space.xs },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: theme.space.sm,
  },
  readout: { flexDirection: 'row', alignItems: 'baseline', gap: theme.space.xs },
  hitArea: { height: theme.size.touchMin, justifyContent: 'center' },
  track: {
    height: theme.size.slider.track,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.border.subtle,
    justifyContent: 'center',
  },
  fill: (ratio: number) => ({
    position: 'absolute',
    start: 0,
    top: 0,
    bottom: 0,
    width: `${ratio * PERCENT}%`,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.brand.solid,
  }),
  thumb: (ratio: number) => ({
    position: 'absolute',
    start: `${ratio * PERCENT}%`,
    width: theme.size.slider.thumb,
    height: theme.size.slider.thumb,
    marginStart: -theme.size.slider.thumb / 2,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.brand.solid,
    boxShadow: theme.elevation[1],
  }),
}));
