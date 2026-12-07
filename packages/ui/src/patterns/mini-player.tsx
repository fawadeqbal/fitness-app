import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon } from '../primitives/icon';
import { Text } from '../primitives/text';

export interface MiniPlayerProps {
  /** The exercise, e.g. "Bench press". Never cut mid-word: it gets its own line. */
  title: string;
  /** The place in it, e.g. "Set 2 of 4". */
  subtitle?: string;
  /** The rest clock while resting ("1:12"); null while lifting. */
  timer: string | null;
  /** Shown instead of the clock while lifting, e.g. "Lifting". */
  statusLabel: string;
  /** 0 to 1 through the workout: a thin line along the bottom edge. */
  progress?: number;
  /** Read out in full, e.g. "Back to workout. Bench press, set 2 of 4, rest 1:12". */
  accessibilityLabel: string;
  onPress: () => void;
}

const PERCENT = 100;
const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

/**
 * A running workout, as a slim row on top of the tab bar card (`TabBar` accessory): one tap back
 * into the player. A live coral dot, the exercise and set on two lines, and the rest clock.
 */
export function MiniPlayer({
  title,
  subtitle,
  timer,
  statusLabel,
  progress,
  accessibilityLabel,
  onPress,
}: MiniPlayerProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      testID="mini-player"
      style={({ pressed }) => styles.row(pressed)}
    >
      <View style={styles.dot} />
      <View style={styles.title}>
        <Text variant="calloutStrong" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" tone="tertiary" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={styles.chip(timer !== null)}>
        <Icon name={timer ? 'timer' : 'bolt'} size="sm" tone={timer ? 'onMoveSoft' : 'secondary'} />
        <Text
          variant={timer ? 'numericS' : 'labelStrong'}
          tone={timer ? 'onMoveSoft' : 'secondary'}
        >
          {timer ?? statusLabel}
        </Text>
      </View>
      <Icon name="forward" size="md" tone="tertiary" />
      {progress !== undefined ? <View style={styles.progress(clamp01(progress))} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: (isPressed: boolean) => ({
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    minHeight: theme.size.miniPlayer,
    paddingStart: theme.space.lg,
    paddingEnd: theme.space.md,
    paddingVertical: theme.space.sm,
    borderBottomWidth: theme.size.border.hairline,
    borderBottomColor: theme.color.border.soft,
    backgroundColor: isPressed ? theme.color.bg.tintPressed : 'transparent',
  }),
  dot: {
    width: theme.space.md,
    height: theme.space.md,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.accent.move,
  },
  title: { flex: 1, minWidth: 0 },
  chip: (isResting: boolean) => ({
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.xs,
    minHeight: theme.size.control.pill,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.full,
    backgroundColor: isResting ? theme.color.accent.moveSoft : theme.color.bg.tintStrong,
  }),
  progress: (share: number) => ({
    position: 'absolute',
    start: 0,
    bottom: 0,
    height: theme.size.progressBar.sm / 2,
    width: `${share * PERCENT}%`,
    backgroundColor: theme.color.accent.move,
  }),
}));
