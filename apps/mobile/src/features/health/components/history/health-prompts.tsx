import { Button, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

/**
 * Some categories are not shared (for example, people who connected when only 3 were asked).
 * Opens the same consent sheet as the first connection.
 */
export function HealthShareMore({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  return (
    <Stack gap="xs" testID="health-share-more">
      <Text variant="label" tone="tertiary">
        {t('healthHistory.shareMoreBody')}
      </Text>
      <Button
        label={t('healthHistory.shareMore')}
        variant="ghost"
        leadingIcon="add"
        onPress={onPress}
      />
    </Stack>
  );
}
