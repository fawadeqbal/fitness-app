import { useRef } from 'react';
import {
  I18nManager,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

export interface ScrubberProps {
  /** 0 to 1; values outside are clamped. */
  value: number;
  /** Called with the new position, 0 to 1, as the person drags or steps. */
  onChange: (value: number) => void;
  /** A drag started: owners usually pause what is playing. */
  onScrubStart?: () => void;
  onScrubEnd?: () => void;
  /** What the position is of, e.g. "Position in the rep". */
  accessibilityLabel: string;
  /** The position in words, e.g. "40 percent". */
  accessibilityValueText: string;
  /** How far one screen-reader swipe moves it. */
  step?: number;
  testID?: string;
}

const PERCENT = 100;
const DEFAULT_STEP = 0.1;
const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

/**
 * A track to drag along (or tap) to jump to a point, e.g. in a 3D rep. The whole 48 dp row takes
 * the touch. Screen readers adjust it with swipes up and down, and it reads its value in words.
 * Right-to-left layouts run it from the right.
 */
export function Scrubber({
  value,
  onChange,
  onScrubStart,
  onScrubEnd,
  accessibilityLabel,
  accessibilityValueText,
  step = DEFAULT_STEP,
  testID,
}: ScrubberProps) {
  const width = useRef(0);
  const position = clamp01(value);
  const toValue = (event: GestureResponderEvent) => {
    if (width.current <= 0) return position;
    const fromLeft = clamp01(event.nativeEvent.locationX / width.current);
    return I18nManager.isRTL ? 1 - fromLeft : fromLeft;
  };

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{
        min: 0,
        max: PERCENT,
        now: Math.round(position * PERCENT),
        text: accessibilityValueText,
      }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) => {
        const delta = event.nativeEvent.actionName === 'increment' ? step : -step;
        onChange(clamp01(position + delta));
      }}
      onLayout={(event: LayoutChangeEvent) => {
        width.current = event.nativeEvent.layout.width;
      }}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(event) => {
        onScrubStart?.();
        onChange(toValue(event));
      }}
      onResponderMove={(event) => onChange(toValue(event))}
      onResponderRelease={() => onScrubEnd?.()}
      onResponderTerminate={() => onScrubEnd?.()}
      style={styles.row}
    >
      <View pointerEvents="none" style={styles.track}>
        <View style={styles.fill(position)} />
      </View>
      <View pointerEvents="none" style={styles.thumb(position)} />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: {
    flex: 1,
    height: theme.size.touchMin,
    justifyContent: 'center',
  },
  track: {
    height: theme.size.progressBar.sm,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.bg.sunken,
    overflow: 'hidden',
  },
  fill: (position: number) => ({
    height: '100%',
    width: `${position * PERCENT}%`,
    backgroundColor: theme.color.brand.solid,
  }),
  // The handle's centre sits on the position: its start edge is pulled back by half its width.
  thumb: (position: number) => ({
    position: 'absolute',
    start: `${position * PERCENT}%`,
    width: theme.size.scrubThumb,
    height: theme.size.scrubThumb,
    marginStart: -theme.size.scrubThumb / 2,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.brand.solid,
    borderWidth: theme.size.border.thick,
    borderColor: theme.color.bg.surface,
  }),
}));
