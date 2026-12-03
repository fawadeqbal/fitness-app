import { Button, IconBadge, Screen, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface FirstWinProps {
  onStart: () => void;
  onLater: () => void;
}

/** The plan is saved: offer a 5-minute starter right now, so day one ends with a win. */
export function FirstWin({ onStart, onLater }: FirstWinProps) {
  const { t } = useTranslation();
  return (
    <Screen
      footer={
        <Stack gap="sm">
          <Button
            label={t('onboarding.firstWin.start')}
            size="lg"
            leadingIcon="play"
            onPress={onStart}
            testID="start-starter"
          />
          <Button label={t('onboarding.firstWin.later')} variant="ghost" onPress={onLater} />
        </Stack>
      }
    >
      <Stack gap="lg" align="center" padding="xl">
        <IconBadge icon="bolt" tone="move" size="xl" isFilled />
        <Text variant="display" align="center" accessibilityRole="header">
          {t('onboarding.firstWin.title')}
        </Text>
        <Text variant="bodyLarge" tone="secondary" align="center">
          {t('onboarding.firstWin.body')}
        </Text>
      </Stack>
    </Screen>
  );
}
