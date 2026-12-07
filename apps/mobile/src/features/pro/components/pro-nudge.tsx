import { Button, Card, Stack, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

/** A kind pointer to Pro where Free runs out (coach replies, chart history). */
export function ProNudge({ message }: { message: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Card variant="brand" padding="md">
      <Stack gap="sm">
        <Text variant="callout">{message}</Text>
        <Button
          label={t('pro.nudge.seePro')}
          variant="secondary"
          leadingIcon="premium"
          onPress={() => router.push('/pro')}
        />
      </Stack>
    </Card>
  );
}
