import { DEFAULT_DAILY_GOALS, freshestArea } from '@fitness/core';
import { ErrorState, Screen, ScreenHeader, Section, Segmented, Skeleton } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { HealthHistorySection } from '@/features/health';
import { BadgesSection } from '@/features/motivation';
import { QuickStartRail } from '@/features/plan';

import { LevelCard } from '../components/level-card';
import { MuscleHeatCard } from '../components/muscle-heat-card';
import { RecordsList } from '../components/records-list';
import { TrainingCalendarCard } from '../components/training-calendar-card';
import { WeekActivityCard } from '../components/week-activity-card';
import { isFirstWeek, WeekCompareCard } from '../components/week-compare-card';
import { WeightCard } from '../components/weight-card';
import { CALENDAR_WEEKS, useActivitySummary } from '../hooks/use-activity-summary';
import { useWeights } from '../hooks/use-weights';
import { PROGRESS_RANGES, useProgressRange } from '../store/progress-range-store';

/**
 * "How am I doing over time?" One range at the top, then sections: where you stand (level),
 * training (this week next to last, minutes, calendar), health from Health Connect, body
 * (weight), muscles, bests, badges.
 */
export function ProgressScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const summary = useActivitySummary();
  const weights = useWeights();
  const [range, setRange] = useProgressRange();
  const fresh = freshestArea(summary.heat);

  return (
    <Screen header={<ScreenHeader title={t('progress.title')} />}>
      <Segmented
        label={t('layout.progress.rangeLabel')}
        options={PROGRESS_RANGES.map((value) => ({
          value,
          label: t(`layout.progress.ranges.${value}`),
        }))}
        value={range}
        onChange={setRange}
      />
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
          <Section
            title={t('layout.progress.training')}
            subtitle={
              isFirstWeek(summary.week)
                ? t('play.week.firstWeek')
                : t('layout.progress.trainingSub')
            }
          >
            <WeekCompareCard week={summary.week} />
            <WeekActivityCard
              minutesByDay={summary.minutesByDay}
              goalMin={DEFAULT_DAILY_GOALS.moveMin}
            />
            <TrainingCalendarCard
              days={summary.calendarDays}
              goalMin={DEFAULT_DAILY_GOALS.moveMin}
              weeks={CALENDAR_WEEKS}
            />
          </Section>
          <HealthHistorySection range={range} />
          <Section title={t('layout.progress.body')}>
            <WeightCard
              entries={weights.data ?? []}
              onLog={() => router.push('/progress/weight')}
            />
          </Section>
          <Section title={t('layout.progress.muscles')}>
            <MuscleHeatCard heat={summary.heat} />
            <QuickStartRail
              title={t('play.fresh.title')}
              hint={t('play.fresh.body', { area: t(`play.quick.names.${fresh}`) })}
              suggested={fresh}
            />
          </Section>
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
