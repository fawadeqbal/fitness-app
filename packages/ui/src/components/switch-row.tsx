import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';

export interface SwitchRowProps {
  label: string;
  /** Short state or context under the label, e.g. "6:00 PM". */
  description?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  isDisabled?: boolean;
}

/** A labelled on/off switch; the whole row is at least 56 dp, one touch target and one control. */
export function SwitchRow({
  label,
  description,
  value,
  onChange,
  isDisabled = false,
}: SwitchRowProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      {...(description ? { accessibilityHint: description } : {})}
      accessibilityState={{ checked: value, disabled: isDisabled }}
      disabled={isDisabled}
      onPress={() => onChange(!value)}
      style={styles.row(isDisabled)}
    >
      <View style={styles.text}>
        <Text variant="bodyStrong">{label}</Text>
        {description ? (
          <Text variant="label" tone="tertiary">
            {description}
          </Text>
        ) : null}
      </View>
      <View style={styles.track(value)}>
        <View style={styles.thumb(value)} />
      </View>
    </Pressable>
  );
}

const ROW_MIN_HEIGHT = 56;
/** Track 52 x 32 with a 24 dp thumb, inset 4 dp. */
const TRACK = { width: 52, height: 32, thumb: 24, inset: 4 } as const;

const styles = StyleSheet.create((theme) => ({
  row: (isDisabled: boolean) => ({
    minHeight: ROW_MIN_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    opacity: isDisabled ? theme.opacity.disabled : 1,
  }),
  text: { flex: 1, gap: theme.space.xxs },
  track: (isOn: boolean) => ({
    width: TRACK.width,
    height: TRACK.height,
    borderRadius: theme.radius.full,
    backgroundColor: isOn ? theme.color.brand.solid : theme.color.border.subtle,
  }),
  thumb: (isOn: boolean) => ({
    position: 'absolute',
    top: TRACK.inset,
    start: isOn ? TRACK.width - TRACK.thumb - TRACK.inset : TRACK.inset,
    width: TRACK.thumb,
    height: TRACK.thumb,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.text.onAccent,
    boxShadow: theme.elevation[2],
  }),
}));
