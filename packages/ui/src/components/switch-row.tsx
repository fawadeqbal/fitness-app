import { Switch, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { Text } from '../primitives/text';

export interface SwitchRowProps {
  label: string;
  /** Short state or context under the label, e.g. "6:00 PM". */
  description?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  isDisabled?: boolean;
}

/** A labelled on/off switch; the whole row is at least 56 dp and reads as one control. */
export function SwitchRow({
  label,
  description,
  value,
  onChange,
  isDisabled = false,
}: SwitchRowProps) {
  const { theme } = useUnistyles();
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Text variant="bodyStrong">{label}</Text>
        {description ? (
          <Text variant="caption" tone="secondary">
            {description}
          </Text>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        disabled={isDisabled}
        accessibilityLabel={label}
        accessibilityRole="switch"
        accessibilityState={{ checked: value, disabled: isDisabled }}
        trackColor={{ false: theme.color.border.strong, true: theme.color.brand.solid }}
        thumbColor={theme.color.bg.raised}
      />
    </View>
  );
}

const ROW_MIN_HEIGHT = 56;

const styles = StyleSheet.create((theme) => ({
  row: {
    minHeight: ROW_MIN_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
  },
  text: { flex: 1, gap: theme.space.xxs },
}));
