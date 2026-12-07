import { useRef, type ReactNode } from 'react';
import { Pressable, ScrollView, View, type ScrollViewInstance } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon } from '../primitives/icon';
import { Text } from '../primitives/text';

export interface ScreenProps {
  children: ReactNode;
  /** Pushed screens: a back button and a title in a fixed top bar. */
  title?: string;
  onBack?: () => void;
  backLabel?: string;
  /** Extra control at the end of the top bar. */
  trailing?: ReactNode;
  /** A custom fixed bar at the top, such as the coach's header. */
  topBar?: ReactNode;
  /** Tab screens: a large title that scrolls with the content (`ScreenHeader`). */
  header?: ReactNode;
  /** Scroll for content screens; fixed for the workout player. */
  isScrollable?: boolean;
  /** Pinned to the bottom (thumb zone), outside the scroll area. */
  footer?: ReactNode;
  /** Keep the newest content in view as it grows (chat). */
  isPinnedToEnd?: boolean;
  /** A floating toast (undo), centred above the footer or the tab bar. */
  toast?: ReactNode;
  /**
   * `focused`: full-screen flows with one question at a time (onboarding). Wider margins, a
   * footer that sits on the canvas without a bar, and content that can centre vertically.
   */
  layout?: 'default' | 'focused';
}

/** Screen container: canvas background, safe-area insets, the 20 dp gutter and 16 dp rhythm. */
export function Screen({
  children,
  title,
  onBack,
  backLabel = 'Back',
  trailing,
  topBar: customTopBar,
  header,
  isScrollable = true,
  footer,
  isPinnedToEnd = false,
  toast,
  layout = 'default',
}: ScreenProps) {
  const isFocused = layout === 'focused';
  const scrollRef = useRef<ScrollViewInstance>(null);
  const topBar =
    customTopBar ??
    (title !== undefined ? (
      // iOS navigation bar: "‹ Back" at the start, the title centred, an action at the end.
      <View style={styles.topBar}>
        <View style={styles.topSide}>
          {onBack ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={backLabel}
              onPress={onBack}
              hitSlop={8}
              style={({ pressed }) => styles.back(pressed)}
            >
              <Icon name="chevronBack" size="lg" tone="brand" />
              <Text variant="bodyMedium" tone="brand" numberOfLines={1}>
                {backLabel}
              </Text>
            </Pressable>
          ) : null}
        </View>
        <View style={styles.topTitle}>
          {/* A long title shrinks to fit the bar before it is cut off. */}
          <Text variant="tileTitle" align="center" accessibilityRole="header" isFit>
            {title}
          </Text>
        </View>
        <View style={[styles.topSide, styles.topEnd]}>{trailing}</View>
      </View>
    ) : null);
  return (
    <View style={styles.root}>
      {topBar}
      {isScrollable ? (
        <ScrollView
          ref={scrollRef}
          {...(isPinnedToEnd
            ? { onContentSizeChange: () => scrollRef.current?.scrollToEnd({ animated: true }) }
            : {})}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="automatic"
          {...(isFocused ? { contentContainerStyle: styles.grow } : {})}
        >
          {header}
          <View style={styles.content(header !== undefined || topBar !== null, isFocused)}>
            {children}
          </View>
        </ScrollView>
      ) : (
        <View style={[styles.content(topBar !== null, isFocused), styles.fill]}>{children}</View>
      )}
      {toast ? (
        <View style={styles.toastLayer} pointerEvents="box-none">
          {toast}
        </View>
      ) : null}
      {footer ? <View style={styles.footer(isFocused)}>{footer}</View> : null}
    </View>
  );
}

export interface ScreenHeaderProps {
  title: string;
  /** Small line above the title, such as the date. */
  subtitle?: string;
  /** Trailing actions, such as the profile avatar. */
  actions?: ReactNode;
}

/** A tab's big title, with an optional subtitle above and actions at the end. */
export function ScreenHeader({ title, subtitle, actions }: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.headerText}>
        {subtitle ? (
          <Text variant="label" tone="tertiary">
            {subtitle}
          </Text>
        ) : null}
        <Text variant="headline" accessibilityRole="header">
          {title}
        </Text>
      </View>
      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  root: {
    flex: 1,
    backgroundColor: theme.color.bg.canvas,
    paddingTop: rt.insets.top,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
    paddingHorizontal: theme.space.md,
    paddingTop: theme.space.xs,
    paddingBottom: theme.space.sm,
  },
  topTitle: { flex: 2, minWidth: 0 },
  topSide: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center' },
  topEnd: { justifyContent: 'flex-end' },
  back: (isPressed: boolean) => ({
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: theme.size.touchMin,
    transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
  }),
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: theme.space.md,
    paddingHorizontal: theme.size.gutter,
    paddingVertical: theme.space.md,
  },
  headerText: { flex: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: theme.space.sm },
  content: (hasHeader: boolean, isFocused: boolean) => ({
    // Only set flexGrow when it should grow: on Android and iOS an explicit `flexGrow: 0` beats
    // the `flex: 1` of `fill`, which collapsed the fixed workout player to its header.
    ...(isFocused ? { flexGrow: 1 } : {}),
    paddingHorizontal: isFocused ? theme.size.gutterWide : theme.size.gutter,
    paddingTop: hasHeader ? 0 : theme.space.lg,
    paddingBottom: theme.space['2xl'],
    gap: theme.space.lg,
  }),
  fill: { flex: 1 },
  grow: { flexGrow: 1 },
  toastLayer: {
    alignItems: 'center',
    paddingHorizontal: theme.space.lg,
    paddingBottom: theme.space.lg,
    marginTop: -theme.space['4xl'],
    zIndex: theme.zIndex.toast,
  },
  footer: (isFocused: boolean) =>
    isFocused
      ? {
          paddingHorizontal: theme.size.gutterWide,
          paddingTop: theme.space.sm,
          paddingBottom: rt.insets.bottom + theme.space.xl,
          gap: theme.space.sm,
        }
      : {
          paddingHorizontal: theme.size.gutter,
          paddingTop: theme.space.md,
          paddingBottom: rt.insets.bottom + theme.space.lg + theme.space.xs,
          gap: theme.space.sm,
          backgroundColor: theme.color.bg.surface,
          borderTopWidth: theme.size.border.hairline,
          borderTopColor: theme.color.border.soft,
        },
}));
