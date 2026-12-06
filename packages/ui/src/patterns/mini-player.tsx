import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon } from '../primitives/icon';
import { Text } from '../primitives/text';

export interface MiniPlayerProps {
  /** "Bench press · Set 2 of 4". */
  title: string;
  /** The rest clock while resting ("1:12"); null while lifting. */
  timer: string | null;
  /** Shown instead of the clock while lifting, e.g. "Lifting". */
  statusLabel: string;
  /** Read out in full, e.g. "Back to workout. Bench press, set 2 of 4, rest 1:12". */
  accessibilityLabel: string;
  onPress: () => void;
}

/**
 * A running workout, docked above the tab bar while you browse: one tap back into the player.
 * Dark inverse pill with a live orange dot, so it never blends into the page.
 */
export function MiniPlayer({
  title,
  timer,
  statusLabel,
  accessibilityLabel,
  onPress,
}: MiniPlayerProps) {
  return (
    <View style={styles.dock}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        testID="mini-player"
        style={({ pressed }) => styles.pill(pressed)}
      >
        <View style={styles.dot} />
        <View style={styles.title}>
          <Text variant="calloutStrong" tone="inverse" numberOfLines={1}>
            {title}
          </Text>
        </View>
        <View style={styles.chip}>
          <Icon name={timer ? 'timer' : 'bolt'} size="sm" tone="inverse" />
          <Text variant={timer ? 'numericS' : 'labelStrong'} tone="inverse">
            {timer ?? statusLabel}
          </Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  // Sits on the canvas right above the floating tab bar, matching its side margins.
  dock: {
    backgroundColor: theme.color.bg.canvas,
    paddingHorizontal: theme.space.lg,
    paddingTop: theme.space.sm,
  },
  pill: (isPressed: boolean) => ({
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    minHeight: theme.size.miniPlayer,
    paddingStart: theme.space.lg,
    paddingEnd: theme.space.sm,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.bg.inverse,
    boxShadow: theme.elevation[3],
    transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
  }),
  dot: {
    width: theme.space.md,
    height: theme.space.md,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.accent.move,
  },
  title: { flex: 1, minWidth: 0 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.xs,
    minHeight: theme.size.control.sm,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.bg.tintStrong,
  },
}));
