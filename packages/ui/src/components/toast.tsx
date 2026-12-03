import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName } from '../primitives/icon';
import { Text } from '../primitives/text';
import { Button } from './button';

export interface ToastProps {
  message: string;
  icon?: IconName;
  /** Every log and delete offers Undo for 5 s (rulebook); the host owns the timer. */
  action?: { label: string; onPress: () => void };
}

/** Presentational toast. Announced politely to screen readers; placed by the host above the tab bar. */
export function Toast({ message, icon, action }: ToastProps) {
  return (
    <View style={styles.toast} accessibilityLiveRegion="polite" accessibilityRole="alert">
      {icon ? <Icon name={icon} tone="primary" /> : null}
      <View style={styles.message}>
        <Text variant="label">{message}</Text>
      </View>
      {action ? <Button label={action.label} onPress={action.onPress} variant="ghost" /> : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    paddingStart: theme.space.lg,
    paddingEnd: theme.space.xs,
    paddingVertical: theme.space.xs,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.color.bg.raised,
    boxShadow: theme.elevation[3],
    zIndex: theme.zIndex.toast,
  },
  message: { flex: 1 },
}));
