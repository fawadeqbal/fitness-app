import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Icon } from '../primitives/icon';
import { Text } from '../primitives/text';
import { CoachMark } from './coach-mark';

export interface CoachBubbleProps {
  from: 'coach' | 'user';
  text: string;
  /** Who said it, for screen readers ("Max", "You"). */
  authorLabel: string;
  /** Small label above the text, such as "Quick tip". */
  badge?: string;
  /** A safety note: a warning card with a title instead of a bubble. */
  isAlert?: boolean;
  /** Heading of a safety note, e.g. "Keeping you safe". */
  alertTitle?: string;
  testID?: string;
}

/** One chat message. Coach messages sit at the start edge beside Max, the person's at the end. */
export function CoachBubble({
  from,
  text,
  authorLabel,
  badge,
  isAlert = false,
  alertTitle,
  testID,
}: CoachBubbleProps) {
  const isCoach = from === 'coach';
  const label = `${authorLabel}: ${alertTitle && isAlert ? `${alertTitle}. ` : ''}${badge ? `${badge}. ` : ''}${text}`;
  if (isAlert) {
    return (
      <View testID={testID} accessible accessibilityLabel={label} style={styles.alert}>
        <Icon name="shield" tone="onXpSoft" isFilled />
        <View style={styles.alertText}>
          {alertTitle ? (
            <Text variant="bodyStrong" tone="onXpSoft">
              {alertTitle}
            </Text>
          ) : null}
          <Text variant="callout" tone="onXpSoft">
            {text}
          </Text>
        </View>
      </View>
    );
  }
  return (
    <View style={styles.row(isCoach)}>
      {isCoach ? <CoachMark size="sm" /> : null}
      <View testID={testID} accessible accessibilityLabel={label} style={styles.bubble(isCoach)}>
        {badge ? (
          <Text variant="captionStrong" tone={isCoach ? 'onBrandSoft' : 'onBrand'}>
            {badge}
          </Text>
        ) : null}
        <Text variant="callout" tone={isCoach ? 'primary' : 'onBrand'}>
          {text}
        </Text>
      </View>
    </View>
  );
}

/** Bubbles are 20 dp round, with a 6 dp corner toward the speaker, like a speech tail. */
const BUBBLE = { radius: 20, tail: 6 } as const;

const styles = StyleSheet.create((theme) => ({
  row: (isCoach: boolean) => ({
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: isCoach ? 'flex-start' : 'flex-end',
    gap: theme.space.sm,
  }),
  bubble: (isCoach: boolean) => ({
    maxWidth: '80%',
    flexShrink: 1,
    gap: theme.space.xxs,
    paddingVertical: theme.space.sm + theme.space.xxs,
    paddingHorizontal: theme.space.lg,
    borderRadius: BUBBLE.radius,
    borderEndEndRadius: isCoach ? BUBBLE.radius : BUBBLE.tail,
    borderEndStartRadius: isCoach ? BUBBLE.tail : BUBBLE.radius,
    backgroundColor: isCoach ? theme.color.bg.surface : theme.color.brand.solid,
    boxShadow: isCoach ? theme.elevation[1] : theme.elevation[0],
  }),
  alert: {
    flexDirection: 'row',
    gap: theme.space.md,
    padding: theme.space.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.color.status.warningSoft,
    borderWidth: theme.size.border.hairline,
    borderColor: theme.color.status.warning,
  },
  alertText: { flex: 1, gap: theme.space.xs },
}));
