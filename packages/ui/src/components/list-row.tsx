import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, type IconName, type IconTone } from '../primitives/icon';
import { Text } from '../primitives/text';
import { IconBadge, type IconBadgeTone } from './icon-badge';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  /** Right-hand (end) text, such as a value: "462 kcal". */
  value?: string;
  icon?: IconName;
  iconTone?: IconTone;
  isIconFilled?: boolean;
  /** Shows the icon in a soft-tinted circle of this tone (settings lists) instead of bare. */
  iconBadge?: IconBadgeTone;
  /** Decorative content at the start in place of an icon, such as a step number. */
  leading?: ReactNode;
  /** Makes the row a button with a chevron. */
  onPress?: () => void;
  /** Extra control at the end, such as a delete button. */
  trailing?: ReactNode;
  /** Inside a `ListGroup`: no card of its own. */
  isFlat?: boolean;
  /** A destructive action (delete account): danger colour, words still say what it does. */
  isDestructive?: boolean;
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
  isIconFilled = false,
  iconBadge,
  leading,
  onPress,
  trailing,
  isFlat = false,
  isDestructive = false,
  accessibilityHint,
  testID,
}: ListRowProps) {
  const label = [title, subtitle, value].filter(Boolean).join(', ');
  const content = (
    <>
      {leading ? (
        <View importantForAccessibility="no-hide-descendants">{leading}</View>
      ) : icon && iconBadge ? (
        <IconBadge
          icon={icon}
          tone={isDestructive ? 'danger' : iconBadge}
          isFilled={isIconFilled}
          // In a grouped list, iOS Settings style: a solid square with a white glyph.
          isSolid={isFlat}
        />
      ) : icon ? (
        <Icon name={icon} tone={isDestructive ? 'danger' : iconTone} isFilled={isIconFilled} />
      ) : null}
      <View style={styles.text}>
        <Text
          variant={isFlat ? 'bodyMedium' : 'bodyStrong'}
          tone={isDestructive ? 'danger' : 'primary'}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text variant="label" tone="tertiary">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? (
        // The value wraps before the title does: the title always keeps half the row.
        <View style={styles.value}>
          <Text variant="numericS" align="end">
            {value}
          </Text>
        </View>
      ) : null}
    </>
  );
  if (!onPress) {
    return (
      <View style={styles.row(isFlat)} testID={testID}>
        <View style={styles.main} accessible accessibilityLabel={label}>
          {content}
        </View>
        {trailing}
      </View>
    );
  }
  return (
    <View style={styles.row(isFlat)} testID={testID}>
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
  row: (isFlat: boolean) => ({
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.xs,
    minHeight: ROW_MIN_HEIGHT,
    borderRadius: isFlat ? 0 : theme.radius.row,
    borderCurve: 'continuous',
    backgroundColor: theme.color.bg.surface,
    boxShadow: isFlat ? theme.elevation[0] : theme.elevation[1],
    paddingEnd: theme.space.xs,
  }),
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    minHeight: ROW_MIN_HEIGHT,
    paddingVertical: theme.space.sm,
    paddingStart: theme.space.lg,
    paddingEnd: theme.space.sm,
    borderRadius: theme.radius.lg,
  },
  pressable: (isPressed: boolean) => ({
    backgroundColor: isPressed ? theme.color.bg.sunken : 'transparent',
    transform: [{ scale: isPressed ? theme.motion.pressScale : 1 }],
  }),
  text: { flex: 1, minWidth: '50%', gap: theme.space.xxs },
  value: { flexShrink: 1 },
  // The chevron points toward the reading direction's end.
  chevron: { transform: [{ scaleX: rt.rtl ? -1 : 1 }] },
}));
