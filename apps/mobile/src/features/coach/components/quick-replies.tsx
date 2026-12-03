import { Button, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

const QUICK_REPLIES = ['tooHard', 'tooEasy', 'shortOnTime', 'sore', 'swap'] as const;

/** Tap-to-ask chips (product plan: quick-reply chips), so typing is the last resort. */
export function QuickReplies({ onPick }: { onPick: (text: string) => void }) {
  const { t } = useTranslation();
  return (
    <Stack gap="xs">
      <Text variant="label" tone="secondary">
        {t('coach.quickReplies.label')}
      </Text>
      <Stack direction="row" gap="sm" wrap>
        {QUICK_REPLIES.map((key) => {
          const text = t(`coach.quickReplies.${key}`);
          return <Button key={key} label={text} variant="secondary" onPress={() => onPick(text)} />;
        })}
      </Stack>
    </Stack>
  );
}
