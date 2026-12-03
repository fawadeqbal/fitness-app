import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName } from '../primitives/icon';
import { Text } from '../primitives/text';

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
      {icon ? <Icon name={icon} size="md" tone="inverse" isFilled /> : null}
      <View style={styles.message}>
        <Text variant="callout" tone="inverse">
          {message}
        </Text>
      </View>
      {action ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action.label}
          onPress={action.onPress}
          hitSlop={ACTION_HIT_SLOP}
          style={({ pressed }) => styles.action(pressed)}
        >
          <Text variant="calloutStrong" tone="inverse">
            {action.label}
          </Text>
        </Pressable>
      ) : (
        <View style={styles.spacer} />
      )}
    </View>
  );
}

/** 40 dp action plus slop reaches the 48 dp target. */
const ACTION_HIT_SLOP = 4;

const styles = StyleSheet.create((theme) => ({
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    minHeight: theme.size.touchMin,
    paddingStart: theme.space.lg,
    paddingEnd: theme.space.xs + theme.space.xxs,
    paddingVertical: theme.space.xs + theme.space.xxs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.bg.inverse,
    boxShadow: theme.elevation[3],
    zIndex: theme.zIndex.toast,
  },
  message: { flex: 1 },
  action: (isPressed: boolean) => ({
    height: theme.size.control.sm,
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.full,
    justifyContent: 'center',
    backgroundColor: isPressed ? theme.color.bg.tintPressed : 'transparent',
  }),
  spacer: { width: theme.space.sm },
}));
