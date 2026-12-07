import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Text } from '../primitives/text';
import { IconButton } from './icon-button';

export interface BottomSheetProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  /** Names the close button and the scrim, e.g. "Close". Also runs on Android back. */
  closeLabel: string;
  onClose: () => void;
  /** Sits under the title and stays put while the list scrolls (filters). */
  toolbar?: ReactNode;
  /** Actions that stay under the content while it scrolls (Continue, Not now). */
  footer?: ReactNode;
  children: ReactNode;
  testID?: string;
}

/**
 * A sheet that slides up over the screen for a choice or a short list (a muscle's exercises).
 * Tap the scrim, the close button or Android back to dismiss.
 */
export function BottomSheet({
  isOpen,
  title,
  subtitle,
  closeLabel,
  onClose,
  toolbar,
  footer,
  children,
  testID,
}: BottomSheetProps) {
  return (
    <Modal visible={isOpen} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable
          style={styles.scrim}
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
          onPress={onClose}
        />
        <View style={styles.sheet} accessibilityViewIsModal testID={testID}>
          <View style={styles.grabber} />
          <View style={styles.header}>
            <View style={styles.titles}>
              <Text variant="titleLarge" accessibilityRole="header">
                {title}
              </Text>
              {subtitle ? (
                <Text variant="callout" tone="tertiary">
                  {subtitle}
                </Text>
              ) : null}
            </View>
            <IconButton icon="close" accessibilityLabel={closeLabel} onPress={onClose} />
          </View>
          {toolbar ? <View style={styles.toolbar}>{toolbar}</View> : null}
          <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </View>
    </Modal>
  );
}

/** The sheet covers at most this share of the screen, so the body map stays in view above. */
const SHEET_MAX_HEIGHT = '72%';

const styles = StyleSheet.create((theme, rt) => ({
  root: { flex: 1, justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: theme.color.bg.scrim },
  sheet: {
    maxHeight: SHEET_MAX_HEIGHT,
    paddingBottom: rt.insets.bottom + theme.space.lg,
    borderTopStartRadius: theme.radius.sheet,
    borderTopEndRadius: theme.radius.sheet,
    backgroundColor: theme.color.bg.canvas,
    boxShadow: theme.elevation[3],
  },
  grabber: {
    alignSelf: 'center',
    width: theme.size.grabber.width,
    height: theme.size.grabber.height,
    marginTop: theme.space.sm,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.border.subtle,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.space.md,
    paddingHorizontal: theme.space.lg,
    paddingTop: theme.space.md,
  },
  titles: { flex: 1, gap: theme.space.xxs },
  toolbar: { paddingHorizontal: theme.space.lg, paddingTop: theme.space.md },
  content: { gap: theme.space.sm, padding: theme.space.lg },
  footer: { gap: theme.space.xs, paddingHorizontal: theme.space.lg },
}));
