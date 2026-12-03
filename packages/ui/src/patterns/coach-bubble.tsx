import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon } from '../primitives/icon';
import { Text } from '../primitives/text';

export interface CoachBubbleProps {
  from: 'coach' | 'user';
  text: string;
  /** Who said it, for screen readers ("Max", "You"). */
  authorLabel: string;
  /** Small label above the text, such as "Quick tip". */
  badge?: string;
  /** Shows a warning icon and a stronger border; the text carries the meaning, never colour. */
  isAlert?: boolean;
  testID?: string;
}

/** One chat message. Coach messages sit at the start edge, the person's at the end (RTL-safe). */
export function CoachBubble({
  from,
  text,
  authorLabel,
  badge,
  isAlert = false,
  testID,
}: CoachBubbleProps) {
  const isCoach = from === 'coach';
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={`${authorLabel}: ${badge ? `${badge}. ` : ''}${text}`}
      style={styles.bubble(isCoach, isAlert)}
    >
      {badge || isAlert ? (
        <View style={styles.badge}>
          {isAlert ? <Icon name="warning" size="sm" tone="danger" /> : null}
          {badge ? (
            <Text variant="caption" tone={isCoach ? 'secondary' : 'onBrand'}>
              {badge}
            </Text>
          ) : null}
        </View>
      ) : null}
      <Text variant="body" tone={isCoach ? 'primary' : 'onBrand'}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  bubble: (isCoach: boolean, isAlert: boolean) => ({
    alignSelf: isCoach ? 'flex-start' : 'flex-end',
    maxWidth: '85%',
    gap: theme.space.xs,
    paddingVertical: theme.space.md,
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.lg,
    // The corner nearest the speaker is tighter, like a speech tail.
    borderStartStartRadius: isCoach ? theme.radius.sm : theme.radius.lg,
    borderStartEndRadius: isCoach ? theme.radius.lg : theme.radius.sm,
    backgroundColor: isCoach ? theme.color.brand.soft : theme.color.brand.solid,
    borderWidth: isAlert ? theme.size.border.thick : 0,
    borderColor: theme.color.status.danger,
  }),
  badge: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xs },
}));
