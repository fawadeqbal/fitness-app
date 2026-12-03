import { REST_EXTEND_SEC } from '@fitness/core';
import { Button, ProgressRing, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface RestPanelProps {
  secondsLeft: number;
  restSec: number;
  nextName: string;
  onExtend: (sec: number) => void;
  onSkip: () => void;
}

const RING_DIAMETER = 220;
const RING_STROKE = 12;

export function RestPanel({ secondsLeft, restSec, nextName, onExtend, onSkip }: RestPanelProps) {
  const { t } = useTranslation();
  return (
    <Stack gap="xl" align="center" justify="center" grow>
      <Text variant="bodyLargeStrong" tone="secondary">
        {t('player.rest')}
      </Text>
      <ProgressRing
        diameter={RING_DIAMETER}
        strokeWidth={RING_STROKE}
        rings={[{ progress: restSec > 0 ? secondsLeft / restSec : 0, tone: 'drink' }]}
        accessibilityLabel={t('player.restA11y', { seconds: secondsLeft })}
      >
        <Text variant="numericXL">{String(secondsLeft)}</Text>
        <Text variant="label" tone="tertiary">
          {t('player.secondsUnit')}
        </Text>
      </ProgressRing>
      <Text variant="body" tone="secondary" align="center">
        {t('player.upNext', { name: nextName })}
      </Text>
      <Stack direction="row" gap="md">
        <Stack grow>
          <Button
            label={t('player.addRest', { seconds: REST_EXTEND_SEC })}
            variant="secondary"
            size="lg"
            onPress={() => onExtend(REST_EXTEND_SEC)}
          />
        </Stack>
        <Stack grow>
          <Button label={t('player.skipRest')} variant="secondary" size="lg" onPress={onSkip} />
        </Stack>
      </Stack>
    </Stack>
  );
}
