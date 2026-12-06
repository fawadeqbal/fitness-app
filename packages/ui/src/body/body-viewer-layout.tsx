import type { ReactNode } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

export interface BodyViewerLayoutProps {
  /** The body, edge to edge behind everything else. */
  stage: ReactNode;
  /** Close, title and the sheet buttons, under the status bar. */
  top: ReactNode;
  /** The camera buttons, down the end edge. */
  rail: ReactNode;
  /** Views, scrubber and playback, on a glass panel above the home indicator. */
  bottom: ReactNode;
  /** With the controls hidden only the stage and `hidden` show, so the body has the whole screen. */
  isChromeShown: boolean;
  /** What stays on screen while the controls are hidden: a way to bring them back. */
  hidden?: ReactNode;
  /** Something laid over the stage under the controls, such as a loading note or a retry. */
  notice?: ReactNode;
}

/**
 * The full-screen 3D viewer: the body fills the space above the playback panel, with the top bar
 * and camera buttons floating over it; with the controls hidden it takes the whole screen. The
 * stage never runs under the panel, so the body is centred in what the person can see.
 * Safe-area aware and start/end (RTL-safe).
 */
export function BodyViewerLayout({
  stage,
  top,
  rail,
  bottom,
  isChromeShown,
  hidden,
  notice,
}: BodyViewerLayoutProps) {
  return (
    <View style={styles.root}>
      <View style={styles.area}>
        <View style={styles.stage}>{stage}</View>
        {notice ? (
          <View style={styles.notice} pointerEvents="box-none">
            {notice}
          </View>
        ) : null}
        {isChromeShown ? (
          <>
            <View style={styles.topShade} pointerEvents="none" />
            <View style={styles.top}>{top}</View>
            <View style={styles.rail}>{rail}</View>
          </>
        ) : hidden ? (
          <View style={styles.hidden}>{hidden}</View>
        ) : null}
      </View>
      {isChromeShown ? <View style={styles.bottom}>{bottom}</View> : null}
    </View>
  );
}

/** The panel's buttons and rows: a glass capsule, like the tab bar, so it reads over any pose. */
export function ViewerPanel({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <View
      style={styles.panel}
      {...(label ? { accessibilityLabel: label, accessibilityRole: 'toolbar' as const } : {})}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  root: { flex: 1, backgroundColor: theme.color.bg.canvas },
  area: { flex: 1 },
  stage: { position: 'absolute', top: 0, bottom: 0, start: 0, end: 0 },
  notice: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: theme.space.lg,
    end: theme.space.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Keeps the title readable over a light body or close-up: the canvas fading into the stage.
  topShade: {
    position: 'absolute',
    top: 0,
    start: 0,
    end: 0,
    height: rt.insets.top + theme.space['4xl'] * 2,
    backgroundImage: `linear-gradient(180deg, ${theme.color.bg.canvas}, transparent)`,
  },
  top: {
    position: 'absolute',
    top: rt.insets.top + theme.space.sm,
    start: theme.space.lg,
    end: theme.space.lg,
  },
  rail: {
    position: 'absolute',
    top: rt.insets.top + theme.space['4xl'] + theme.space.lg,
    end: theme.space.lg,
  },
  bottom: {
    gap: theme.space.md,
    paddingTop: theme.space.lg,
    paddingHorizontal: theme.space.lg,
    paddingBottom: rt.insets.bottom + theme.space.lg,
    borderTopStartRadius: theme.radius.sheet,
    borderTopEndRadius: theme.radius.sheet,
    borderCurve: 'continuous',
    backgroundColor: theme.color.bg.bar,
    borderTopWidth: theme.size.border.hairline,
    borderColor: theme.color.border.soft,
  },
  hidden: {
    position: 'absolute',
    top: rt.insets.top + theme.space.sm,
    end: theme.space.lg,
  },
  panel: {
    gap: theme.space.xs,
    padding: theme.space.xs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.bg.bar,
    borderWidth: theme.size.border.hairline,
    borderColor: theme.color.border.soft,
  },
}));
