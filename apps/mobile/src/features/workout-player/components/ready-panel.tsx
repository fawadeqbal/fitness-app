import { Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface ReadyPanelProps {
  planName: string;
  minutes: number;
  setCount: number;
}

export function ReadyPanel({ planName, minutes, setCount }: ReadyPanelProps) {
  const { t } = useTranslation();
  return (
    <Stack gap="md" justify="center" grow>
      <Text variant="label" tone="secondary">
        {t('player.startTitle')}
      </Text>
      <Text variant="display" accessibilityRole="header">
        {planName}
      </Text>
      <Text variant="bodyLarge" tone="secondary">
        {t('player.startBody', { minutes, count: setCount })}
      </Text>
    </Stack>
  );
}
