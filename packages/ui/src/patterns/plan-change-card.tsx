import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Button } from '../components/button';
import { Icon } from '../primitives/icon';
import { Stack } from '../primitives/stack';
import { Text } from '../primitives/text';

export type PlanChangeStatus = 'pending' | 'accepted' | 'rejected';

export interface PlanChangeCardProps {
  eyebrow: string;
  /** What changes, in plain words ("One set less on every exercise"). */
  title: string;
  /** Why the coach suggests it (product plan: every change has a human-readable reason). */
  reason?: string | null;
  status: PlanChangeStatus;
  labels: { accept: string; reject: string; accepted: string; rejected: string; undo: string };
  onAccept: () => void;
  onReject: () => void;
  onUndo: () => void;
  isBusy?: boolean;
  testID?: string;
}

/** A coach proposal the person accepts or rejects. Decisions can be undone. */
export function PlanChangeCard({
  eyebrow,
  title,
  reason,
  status,
  labels,
  onAccept,
  onReject,
  onUndo,
  isBusy = false,
  testID,
}: PlanChangeCardProps) {
  return (
    <View style={styles.card} {...(testID ? { testID } : {})}>
      <Stack direction="row" gap="sm" align="center">
        <Icon name="event" size="sm" tone="onBrandSoft" />
        <Text variant="labelStrong" tone="onBrandSoft">
          {eyebrow}
        </Text>
      </Stack>
      <Text variant="calloutStrong">{title}</Text>
      {reason ? (
        <Text variant="label" tone="tertiary">
          {reason}
        </Text>
      ) : null}
      {status === 'pending' ? (
        <Stack direction="row" gap="sm">
          <Stack grow>
            <Button
              label={labels.accept}
              onPress={onAccept}
              isLoading={isBusy}
              leadingIcon="check"
              size="md"
            />
          </Stack>
          <Stack grow>
            <Button
              label={labels.reject}
              onPress={onReject}
              variant="secondary"
              isDisabled={isBusy}
            />
          </Stack>
        </Stack>
      ) : (
        <View style={styles.decided}>
          <Stack direction="row" gap="xs" align="center" grow>
            <Icon
              name={status === 'accepted' ? 'checkCircle' : 'close'}
              size="sm"
              tone={status === 'accepted' ? 'success' : 'tertiary'}
              isFilled
            />
            <Text
              variant="labelStrong"
              tone={status === 'accepted' ? 'success' : 'tertiary'}
              accessibilityLiveRegion="polite"
            >
              {status === 'accepted' ? labels.accepted : labels.rejected}
            </Text>
          </Stack>
          <Button label={labels.undo} onPress={onUndo} variant="ghost" isLoading={isBusy} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  card: {
    gap: theme.space.md,
    padding: theme.space.lg,
    borderRadius: theme.radius.card,
    backgroundColor: theme.color.bg.surface,
    borderWidth: theme.size.border.hairline,
    borderColor: theme.color.border.focus,
    boxShadow: theme.elevation[1],
  },
  decided: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
    paddingStart: theme.space.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.color.bg.sunken,
  },
}));
