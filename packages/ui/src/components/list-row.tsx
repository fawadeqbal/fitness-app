import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName, type IconTone } from '../primitives/icon';
import { Text } from '../primitives/text';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  /** Right-hand (end) text, such as a value: "462 kcal". */
  value?: string;
  icon?: IconName;
  iconTone?: IconTone;
  /** Makes the row a button with a chevron. */
  onPress?: () => void;
  /** Extra control at the end, such as a delete button. */
  trailing?: ReactNode;
  accessibilityHint?: string;
  testID?: string;
}

/** One line in a list: at least 56 dp tall; the whole row is the touch target when pressable. */
export function ListRow({
  title,
  subtitle,
  value,
  icon,
  iconTone = 'secondary',
  onPress,
  trailing,
  accessibilityHint,
  testID,
}: ListRowProps) {
  const label = [title, subtitle, value].filter(Boolean).join(', ');
  const content = (
    <>
      {icon ? <Icon name={icon} tone={iconTone} /> : null}
      <View style={styles.text}>
        <Text variant="bodyStrong">{title}</Text>
        {subtitle ? (
          <Text variant="caption" tone="secondary">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? <Text variant="bodyStrong">{value}</Text> : null}
    </>
  );
  if (!onPress) {
    return (
      <View style={styles.row} testID={testID}>
        <View style={styles.main} accessible accessibilityLabel={label}>
          {content}
        </View>
        {trailing}
      </View>
    );
  }
  return (
    <View style={styles.row} testID={testID}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={accessibilityHint}
        style={({ pressed }) => [styles.main, styles.pressable(pressed)]}
      >
        {content}
        <View style={styles.chevron}>
          <Icon name="forward" size="md" tone="tertiary" />
        </View>
      </Pressable>
      {trailing}
    </View>
  );
}

const ROW_MIN_HEIGHT = 56;

const styles = StyleSheet.create((theme, rt) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.xs,
    minHeight: ROW_MIN_HEIGHT,
    borderRadius: theme.radius.md,
    backgroundColor: theme.color.bg.surface,
    paddingEnd: theme.space.xs,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    minHeight: ROW_MIN_HEIGHT,
    paddingVertical: theme.space.sm,
    paddingStart: theme.space.lg,
    paddingEnd: theme.space.sm,
    borderRadius: theme.radius.md,
  },
  pressable: (isPressed: boolean) => ({
    backgroundColor: isPressed ? theme.color.bg.sunken : 'transparent',
  }),
  text: { flex: 1, gap: theme.space.xxs },
  // The chevron points toward the reading direction's end.
  chevron: { transform: [{ scaleX: rt.rtl ? -1 : 1 }] },
}));
