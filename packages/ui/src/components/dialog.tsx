import { Modal, Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';

export interface DialogAction {
  label: string;
  onPress: () => void;
  /** Deletes or loses something: drawn in the danger colour (the words still say what it does). */
  isDestructive?: boolean;
}

export interface DialogProps {
  isOpen: boolean;
  title: string;
  body: string;
  /** The safe choice, e.g. "Keep going". Also runs on the Android back button. */
  cancel: DialogAction;
  confirm: DialogAction;
}

/**
 * iOS-style alert for consequential actions only (rulebook: confirm only destructive actions):
 * a centred title and message, then the actions as full-width rows split by hairlines, the safe
 * choice last and bold.
 */
export function Dialog({ isOpen, title, body, cancel, confirm }: DialogProps) {
  return (
    <Modal visible={isOpen} transparent animationType="fade" onRequestClose={cancel.onPress}>
      <View style={styles.scrim}>
        <View style={styles.card} accessibilityViewIsModal accessibilityRole="alert">
          <View style={styles.text}>
            <Text variant="tileTitle" align="center" accessibilityRole="header">
              {title}
            </Text>
            <Text variant="callout" tone="secondary" align="center">
              {body}
            </Text>
          </View>
          <AlertAction action={confirm} />
          <AlertAction action={cancel} isBold />
        </View>
      </View>
    </Modal>
  );
}

function AlertAction({ action, isBold = false }: { action: DialogAction; isBold?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={action.label}
      onPress={action.onPress}
      style={({ pressed }) => styles.action(pressed)}
    >
      <Text
        variant={isBold ? 'bodyStrong' : 'bodyMedium'}
        tone={action.isDestructive ? 'danger' : 'brand'}
        align="center"
      >
        {action.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  scrim: {
    flex: 1,
    justifyContent: 'center',
    padding: theme.space['2xl'],
    backgroundColor: theme.color.bg.scrim,
  },
  card: {
    overflow: 'hidden',
    borderRadius: theme.radius.card,
    borderCurve: 'continuous',
    backgroundColor: theme.color.bg.raised,
    boxShadow: theme.elevation[3],
  },
  text: {
    gap: theme.space.xs,
    paddingHorizontal: theme.space.lg,
    paddingTop: theme.space.lg,
    paddingBottom: theme.space.md,
  },
  action: (isPressed: boolean) => ({
    minHeight: theme.size.touchMin,
    justifyContent: 'center',
    paddingHorizontal: theme.space.md,
    borderTopWidth: theme.size.border.hairline,
    borderColor: theme.color.border.soft,
    backgroundColor: isPressed ? theme.color.bg.sunken : 'transparent',
  }),
}));
