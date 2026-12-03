import { durationMin, predictSessionXp, totalVolumeKg } from '@fitness/core';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Icon,
  Screen,
  Skeleton,
  Stack,
  StatTile,
  Text,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { now } from '@/lib/clock';

import { useSession } from '../hooks/use-workout-log';

const SHORT_SESSION_SETS = 3;

/** Celebrates showing up: time, sets, volume and predicted XP (the server grants the real XP). */
export function FinishScreen({ sessionId }: { sessionId: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { data, isPending, isError, refetch } = useSession(sessionId);
  const goToday = () => router.replace('/');

  if (isPending) {
    return (
      <Screen>
        <Skeleton accessibilityLabel={t('common.loading')} lines={4} />
      </Screen>
    );
  }
  if (isError) {
    return (
      <Screen>
        <ErrorState
          message={t('errors.unknown')}
          retryLabel={t('common.retry')}
          onRetry={() => void refetch()}
        />
      </Screen>
    );
  }
  if (!data) {
    return (
      <Screen>
        <EmptyState
          icon="train"
          title={t('errors.notFound')}
          body={t('finish.body')}
          action={{ label: t('finish.done'), onPress: goToday }}
        />
      </Screen>
    );
  }

  const { session, sets } = data;
  const xp = predictSessionXp(sets.length);
  return (
    <Screen footer={<Button label={t('finish.done')} size="player" onPress={goToday} />}>
      <Stack gap="md" align="center" padding="xl">
        <Icon name="trophy" size="xl" tone="xp" />
        <Text variant="display" align="center" accessibilityRole="header">
          {t('finish.title')}
        </Text>
        <Text variant="bodyLarge" tone="secondary" align="center">
          {sets.length < SHORT_SESSION_SETS ? t('finish.shortSession') : t('finish.body')}
        </Text>
      </Stack>
      <Stack direction="row" gap="sm">
        <StatTile
          value={String(durationMin(session.startedAt, session.finishedAt ?? now()))}
          label={t('finish.duration')}
        />
        <StatTile value={String(sets.length)} label={t('finish.sets')} />
        <StatTile value={String(totalVolumeKg(sets))} label={t('finish.volume')} />
      </Stack>
      <Card variant="brand" accessibilityLabel={t('finish.xpA11y', { xp })}>
        <Stack direction="row" gap="sm" align="center" justify="center">
          <Icon name="sparkles" tone="brand" />
          <Text variant="numericM" tone="brand">
            {t('finish.xp', { xp })}
          </Text>
        </Stack>
      </Card>
    </Screen>
  );
}
