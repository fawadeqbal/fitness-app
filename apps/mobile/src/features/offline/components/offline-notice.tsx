import { Card, Icon, Stack, Text } from '@fitness/ui';

import { useIsOnline } from '@/lib/query-network';

interface OfflineNoticeProps {
  /** What still works and what waits for signal, in kind words. */
  message: string;
}

/**
 * The one offline message every screen uses: shown only without signal, icon plus words (never
 * colour alone), announced politely by screen readers, never blocking.
 */
export function OfflineNotice({ message }: OfflineNoticeProps) {
  const isOnline = useIsOnline();
  if (isOnline) return null;
  return (
    <Card variant="outlined" padding="md" accessibilityLabel={message} testID="offline-notice">
      <Stack direction="row" align="center" gap="sm">
        <Icon name="offline" size="sm" tone="secondary" />
        <Stack grow>
          <Text variant="footnote" tone="secondary" accessibilityLiveRegion="polite">
            {message}
          </Text>
        </Stack>
      </Stack>
    </Card>
  );
}
