import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon } from '../primitives/icon';
import { Text } from '../primitives/text';

export interface QuestRowProps {
  title: string;
  /** Already formatted ("+10 XP"). */
  reward: string;
  isDone: boolean;
  /** Spoken after the title, e.g. "Done" or "Not done yet". */
  stateLabel: string;
  /** Opens where the quest is done. Done quests are not pressable. */
  onPress?: () => void;
  testID?: string;
}

/**
 * One daily quest on its own card: an empty ring, or a green tick with the title struck
 * through once done (shape and text change, not only colour), and the XP reward at the end.
 */
export function QuestRow({ title, reward, isDone, stateLabel, onPress, testID }: QuestRowProps) {
  return (
    <Pressable
      testID={testID}
      {...(onPress ? { onPress, accessibilityRole: 'button' as const } : {})}
      disabled={!onPress}
      accessibilityLabel={`${title}, ${stateLabel}, ${reward}`}
      style={({ pressed }) => styles.row(pressed && onPress !== undefined)}
    >
      <View style={styles.check(isDone)}>
        {isDone ? <Icon name="check" size="sm" tone="onAccent" /> : null}
      </View>
      <View style={styles.title}>
        <Text variant="callout" tone={isDone ? 'tertiary' : 'primary'}>
          {title}
        </Text>
      </View>
      <View style={styles.reward}>
        <Text variant="captionStrong" tone="onXpSoft">
          {reward}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: (isPressed: boolean) => ({
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    minHeight: theme.size.buttonLarge,
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.sm,
    borderRadius: theme.radius.row,
    backgroundColor: isPressed ? theme.color.bg.tintPressed : theme.color.bg.surface,
    boxShadow: theme.elevation[1],
  }),
  check: (isDone: boolean) => ({
    width: theme.size.icon.tile,
    height: theme.size.icon.tile,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: theme.size.border.thick,
    borderColor: isDone ? theme.color.status.success : theme.color.border.strong,
    backgroundColor: isDone ? theme.color.status.success : 'transparent',
  }),
  title: { flex: 1, minWidth: 0 },
  reward: {
    paddingHorizontal: theme.space.sm,
    paddingVertical: theme.space.xxs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.color.accent.xpSoft,
  },
}));
