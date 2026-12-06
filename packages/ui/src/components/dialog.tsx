import { Modal, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';
import { Button } from './button';

export interface DialogAction {
  label: string;
  onPress: () => void;
}

export interface DialogProps {
  isOpen: boolean;
  title: string;
  body: string;
  /** The safe choice, e.g. "Keep going". Also runs on the Android back button. */
  cancel: DialogAction;
  confirm: DialogAction;
}

/** Confirmation for consequential actions only (rulebook: confirm only destructive actions). */
export function Dialog({ isOpen, title, body, cancel, confirm }: DialogProps) {
  return (
    <Modal visible={isOpen} transparent animationType="fade" onRequestClose={cancel.onPress}>
      <View style={styles.scrim}>
        <View style={styles.card} accessibilityViewIsModal accessibilityRole="alert">
          <Text variant="title" accessibilityRole="header">
            {title}
          </Text>
          <Text variant="body" tone="secondary">
            {body}
          </Text>
          <View style={styles.actions}>
            <Button label={cancel.label} onPress={cancel.onPress} variant="secondary" size="lg" />
            <Button label={confirm.label} onPress={confirm.onPress} variant="primary" size="lg" />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create((theme) => ({
  scrim: {
    flex: 1,
    justifyContent: 'center',
    padding: theme.space.xl,
    backgroundColor: theme.color.bg.scrim,
  },
  card: {
    gap: theme.space.md,
    padding: theme.space.xl,
    borderRadius: theme.radius.sheet,
    backgroundColor: theme.color.bg.raised,
    boxShadow: theme.elevation[3],
  },
  actions: {
    gap: theme.space.sm,
    marginTop: theme.space.sm,
  },
}));
