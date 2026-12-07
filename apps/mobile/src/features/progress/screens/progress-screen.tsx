import {
  DEFAULT_DAILY_GOALS,
  freshestArea,
  HISTORY_RANGES,
  type HistoryRange,
} from '@fitness/core';
import { ErrorState, Screen, ScreenHeader, Segmented, Skeleton } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { HealthHistorySection, useHealthAccess } from '@/features/health';
import { BadgesSection } from '@/features/motivation';
import { QuickStartRail } from '@/features/plan';

import { LevelCard } from '../components/level-card';
import { MuscleHeatCard } from '../components/muscle-heat-card';
import { RecordsList } from '../components/records-list';
import { TrainingCalendarCard } from '../components/training-calendar-card';
import { WeekActivityCard } from '../components/week-activity-card';
import { WeekCompareCard } from '../components/week-compare-card';
import { WeightCard } from '../components/weight-card';
import { CALENDAR_WEEKS, useActivitySummary } from '../hooks/use-activity-summary';
import { useWeights } from '../hooks/use-weights';

/**
 * Progress tab: level and streak, this week next to last, Health Connect history for the range,
 * weight trend, activity, muscles with a
 * quick workout for the freshest area, bests and badges.
 */
export function ProgressScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const summary = useActivitySummary();
  const weights = useWeights();
  const fresh = freshestArea(summary.heat);
  const [range, setRange] = useState<HistoryRange>('week');
  // The range only changes the Health history for now, so it shows once something is shared.
  const isHealthShared = (useHealthAccess().data?.granted.length ?? 0) > 0;

  return (
    <Screen header={<ScreenHeader title={t('progress.title')} />}>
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
          <LevelCard level={summary.level} streak={summary.streak} workouts={summary.workouts} />
          <WeekCompareCard week={summary.week} />
          {isHealthShared ? (
            <Segmented
              label={t('healthHistory.rangeLabel')}
              options={HISTORY_RANGES.map((value) => ({
                value,
                label: t(`healthHistory.ranges.${value}`),
              }))}
              value={range}
              onChange={setRange}
            />
          ) : null}
          <HealthHistorySection range={range} />
          <WeightCard entries={weights.data ?? []} onLog={() => router.push('/progress/weight')} />
          <WeekActivityCard
            minutesByDay={summary.minutesByDay}
            goalMin={DEFAULT_DAILY_GOALS.moveMin}
          />
          <TrainingCalendarCard
            days={summary.calendarDays}
            goalMin={DEFAULT_DAILY_GOALS.moveMin}
            weeks={CALENDAR_WEEKS}
          />
          <MuscleHeatCard heat={summary.heat} />
          <QuickStartRail
            title={t('play.fresh.title')}
            hint={t('play.fresh.body', { area: t(`play.quick.names.${fresh}`) })}
            suggested={fresh}
          />
          <RecordsList
            records={summary.records}
            nameOf={summary.exerciseName}
            onOpen={(exerciseId) =>
              router.push({ pathname: '/exercise/[exerciseId]', params: { exerciseId } })
            }
          />
          <BadgesSection stats={summary.badgeStats} />
        </>
      ) : null}
    </Screen>
  );
}
