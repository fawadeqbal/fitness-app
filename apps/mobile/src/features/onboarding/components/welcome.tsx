import { CoachMark, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

/** Max says hello. The whole flow takes about two minutes. */
export function Welcome() {
  const { t } = useTranslation();
  return (
    <Stack gap="lg" align="center" padding="xl">
      <CoachMark size="xl" />
      <Text variant="display" align="center" accessibilityRole="header">
        {t('onboarding.welcome.title')}
      </Text>
      <Text variant="bodyLarge" tone="secondary" align="center">
        {t('onboarding.welcome.body')}
      </Text>
    </Stack>
  );
}
