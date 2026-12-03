import { useRef, type ReactNode } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

export interface ScreenProps {
  children: ReactNode;
  /** Scroll for content screens; fixed for the workout player. */
  isScrollable?: boolean;
  /** Pinned to the bottom (thumb zone), outside the scroll area. */
  footer?: ReactNode;
  /** Keep the newest content in view as it grows (chat). */
  isPinnedToEnd?: boolean;
}

/** Screen container: canvas background, safe-area insets and the standard gutter. */
export function Screen({
  children,
  isScrollable = true,
  footer,
  isPinnedToEnd = false,
}: ScreenProps) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  return (
    <View style={styles.root}>
      {isScrollable ? (
        <ScrollView
          ref={scrollRef}
          {...(isPinnedToEnd
            ? { onContentSizeChange: () => scrollRef.current?.scrollToEnd({ animated: true }) }
            : {})}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
          contentInsetAdjustmentBehavior="automatic"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, styles.fill]}>{children}</View>
      )}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  root: {
    flex: 1,
    backgroundColor: theme.color.bg.canvas,
    paddingTop: rt.insets.top,
  },
  content: {
    padding: theme.space.lg,
    gap: theme.space.md,
  },
  fill: { flex: 1 },
  footer: {
    paddingHorizontal: theme.space.lg,
    paddingTop: theme.space.sm,
    paddingBottom: rt.insets.bottom + theme.space.lg,
    gap: theme.space.sm,
  },
}));
