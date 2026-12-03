import { DEFAULT_DAILY_GOALS } from '@fitness/core';
import { ErrorState, Screen, Skeleton, Stack, StatTile, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { BadgesSection } from '@/features/motivation';

import { MuscleHeatCard } from '../components/muscle-heat-card';
import { RecordsList } from '../components/records-list';
import { WeekActivityCard } from '../components/week-activity-card';
import { WeightCard } from '../components/weight-card';
import { useActivitySummary } from '../hooks/use-activity-summary';
import { useWeights } from '../hooks/use-weights';

/** Progress tab: streak and level, weight trend, this week's activity and muscles, bests, badges. */
export function ProgressScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const summary = useActivitySummary();
  const weights = useWeights();
  const format = (value: number) => value.toLocaleString(i18n.language);

  return (
    <Screen>
      <Text variant="headline" accessibilityRole="header">
        {t('progress.title')}
      </Text>
      {summary.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={6} /> : null}
      {summary.isError ? (
        <ErrorState
          message={t('progress.loadError')}
          retryLabel={t('common.retry')}
          onRetry={summary.refetch}
        />
      ) : null}
      {!summary.isPending && !summary.isError ? (
        <>
          <Stack direction="row" gap="sm">
            <StatTile value={format(summary.streak)} label={t('progress.stats.streak')} />
            <StatTile value={format(summary.level.level)} label={t('progress.stats.level')} />
            <StatTile value={format(summary.workouts)} label={t('progress.stats.workouts')} />
          </Stack>
          <Text variant="caption" tone="secondary" align="center">
            {t('progress.stats.xpToNext', {
              xp: format(summary.level.xpForNextLevel - summary.level.xpIntoLevel),
              level: format(summary.level.level + 1),
            })}
          </Text>
          <WeightCard entries={weights.data ?? []} onLog={() => router.push('/progress/weight')} />
          <WeekActivityCard
            minutesByDay={summary.minutesByDay}
            goalMin={DEFAULT_DAILY_GOALS.moveMin}
          />
          <MuscleHeatCard heat={summary.heat} />
          <RecordsList records={summary.records} nameOf={summary.exerciseName} />
          <BadgesSection stats={summary.badgeStats} />
        </>
      ) : null}
    </Screen>
  );
}
