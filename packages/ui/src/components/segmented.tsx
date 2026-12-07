import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedProps<T extends string> {
  /** Names the group for screen readers, e.g. "Body side". */
  label: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Hug the labels instead of filling the row. */
  isCompact?: boolean;
}

/** Segmented control: one choice of 2 to 4, a raised pill on a sunken track. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  isCompact = false,
}: SegmentedProps<T>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.track(isCompact)}>
      {options.map((option) => {
        const isOn = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: isOn }}
            onPress={() => onChange(option.value)}
            hitSlop={SEGMENT_HIT_SLOP}
            style={styles.segment(isOn, isCompact)}
          >
            <Text
              variant="labelStrong"
              tone={isOn ? 'primary' : 'tertiary'}
              align="center"
              numberOfLines={MAX_LABEL_LINES}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Large text wraps a label to a second line rather than cutting it to "Mo…". */
const MAX_LABEL_LINES = 2;

/** The 4 dp track padding brings a 40 dp segment to the 48 dp target. */
const SEGMENT_HIT_SLOP = 4;

const styles = StyleSheet.create((theme) => ({
  track: (isCompact: boolean) => ({
    flexDirection: 'row',
    ...(isCompact ? {} : { alignSelf: 'stretch' as const }),
    padding: theme.space.xs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.bg.sunken,
  }),
  segment: (isOn: boolean, isCompact: boolean) => ({
    flexGrow: isCompact ? 0 : 1,
    flexShrink: 1,
    flexBasis: isCompact ? 'auto' : 0,
    minWidth: isCompact ? theme.size.touchMin : 0,
    minHeight: theme.size.control.sm,
    paddingVertical: theme.space.xxs,
    paddingHorizontal: isCompact ? theme.space.lg : theme.space.sm + theme.space.xxs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.full,
    backgroundColor: isOn ? theme.color.bg.surface : 'transparent',
    boxShadow: isOn ? theme.elevation[1] : theme.elevation[0],
  }),
}));
