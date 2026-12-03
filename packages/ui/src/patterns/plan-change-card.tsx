import { Button } from '../components/button';
import { Card } from '../components/card';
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
    <Card variant="outlined" {...(testID ? { testID } : {})}>
      <Stack gap="sm">
        <Stack direction="row" gap="xs" align="center">
          <Icon name="sparkles" size="sm" tone="brand" />
          <Text variant="label" tone="brand">
            {eyebrow}
          </Text>
        </Stack>
        <Text variant="bodyStrong">{title}</Text>
        {reason ? (
          <Text variant="body" tone="secondary">
            {reason}
          </Text>
        ) : null}
        {status === 'pending' ? (
          <Stack direction="row" gap="sm" wrap>
            <Button
              label={labels.accept}
              onPress={onAccept}
              isLoading={isBusy}
              leadingIcon="check"
            />
            <Button label={labels.reject} onPress={onReject} variant="ghost" isDisabled={isBusy} />
          </Stack>
        ) : (
          <Stack direction="row" gap="sm" align="center" justify="between" wrap>
            <Stack direction="row" gap="xs" align="center">
              <Icon
                name={status === 'accepted' ? 'check' : 'close'}
                size="sm"
                tone={status === 'accepted' ? 'success' : 'tertiary'}
              />
              <Text
                variant="label"
                tone={status === 'accepted' ? 'success' : 'secondary'}
                accessibilityLiveRegion="polite"
              >
                {status === 'accepted' ? labels.accepted : labels.rejected}
              </Text>
            </Stack>
            <Button label={labels.undo} onPress={onUndo} variant="ghost" isLoading={isBusy} />
          </Stack>
        )}
      </Stack>
    </Card>
  );
}
