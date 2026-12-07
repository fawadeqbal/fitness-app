import { Card, Screen, Stack, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

const SECTIONS = ['stored', 'where', 'coach', 'never', 'control'] as const;

/** How we handle your data, in plain words (rulebook: consent, export, deletion). */
export function PrivacyScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Screen title={t('legal.privacy.title')} onBack={router.back} backLabel={t('common.back')}>
      <Text variant="body" tone="secondary">
        {t('legal.privacy.intro')}
      </Text>
      {SECTIONS.map((section) => (
        <Card key={section}>
          <Stack gap="xs">
            <Text variant="bodyStrong" accessibilityRole="header">
              {t(`legal.privacy.sections.${section}.title`)}
            </Text>
            <Text variant="body" tone="secondary">
              {t(`legal.privacy.sections.${section}.body`)}
            </Text>
          </Stack>
        </Card>
      ))}
    </Screen>
  );
}
