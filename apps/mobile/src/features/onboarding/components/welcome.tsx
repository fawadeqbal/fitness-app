import { CoachMark, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

/** Max says hello, centred on the screen. The whole flow takes about two minutes. */
export function Welcome() {
  const { t } = useTranslation();
  return (
    <Stack grow justify="center" align="center" gap="md">
      <Stack padding="lg">
        <CoachMark size="hero" />
      </Stack>
      <Text variant="displaySoft" align="center" accessibilityRole="header">
        {t('onboarding.welcome.title')}
      </Text>
      <Text variant="bodyLarge" tone="secondary" align="center">
        {t('onboarding.welcome.body')}
      </Text>
    </Stack>
  );
}
