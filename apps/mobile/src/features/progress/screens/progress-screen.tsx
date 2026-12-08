import { DEFAULT_DAILY_GOALS, freshAreaToSuggest } from '@fitness/core';
import { ErrorState, Screen, ScreenHeader, Section, Segmented, Skeleton } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { HealthHistorySection } from '@/features/health';
import { BadgesSection } from '@/features/motivation';
import { DailyWinsSection } from '@/features/today';
import { OfflineNotice } from '@/features/offline';
import { QuickStartRail } from '@/features/plan';

import { LevelCard } from '../components/level-card';
import { MuscleHeatCard } from '../components/muscle-heat-card';
import { RecordsList } from '../components/records-list';
import { TrainingCalendarCard } from '../components/training-calendar-card';
import { WeekActivityCard } from '../components/week-activity-card';
import { isFirstWeek, isNewWeek, WeekCompareCard } from '../components/week-compare-card';
import { WeightCard } from '../components/weight-card';
import { CALENDAR_WEEKS, useActivitySummary } from '../hooks/use-activity-summary';
import { useBodyWeights } from '../hooks/use-body-weights';
import { PROGRESS_RANGES, useProgressRange } from '../store/progress-range-store';

/**
 * "How am I doing over time?" Sections: where you stand (level), training (this week next to
 * last, minutes, calendar), health from Health Connect (with its own range), body (one weight,
 * from the log and Health Connect), muscles, bests, badges. Health and body do not depend on the
 * workout log, so they still show when the log fails to load.
 */
export function ProgressScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const summary = useActivitySummary();
  const weights = useBodyWeights();
  const [range, setRange] = useProgressRange();
  const isReady = !summary.isPending && !summary.isError;
  const fresh = freshAreaToSuggest(summary.heat);

  return (
    <Screen header={<ScreenHeader title={t('progress.title')} />}>
      <OfflineNotice message={t('offline.saved')} />
      {summary.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={6} /> : null}
      {summary.isError ? (
        <ErrorState
          message={t('progress.loadError')}
          retryLabel={t('common.retry')}
          onRetry={summary.refetch}
        />
      ) : null}
      {isReady ? (
        <>
          <LevelCard level={summary.level} streak={summary.streak} workouts={summary.workouts} />
          <DailyWinsSection />
          <Section
            title={t('layout.progress.training')}
            subtitle={
              isFirstWeek(summary.week)
                ? t('play.week.firstWeek')
                : isNewWeek(summary.week)
                  ? t('layout.progress.trainingNewWeek')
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
        </>
      ) : null}
      <HealthHistorySection
        range={range}
        rangePicker={
          <Segmented
            label={t('layout.progress.rangeLabel')}
            options={PROGRESS_RANGES.map((value) => ({
              value,
              label: t(`layout.progress.ranges.${value}`),
            }))}
            value={range}
            onChange={setRange}
          />
        }
      />
      {weights.data ? (
        <Section title={t('layout.progress.body')}>
          <WeightCard
            entries={weights.data}
            bodyFatPercent={weights.bodyFatPercent}
            onLog={() => router.push('/progress/weight')}
          />
        </Section>
      ) : null}
      {isReady ? (
        <>
          <Section title={t('layout.progress.muscles')}>
            <MuscleHeatCard heat={summary.heat} />
            <QuickStartRail
              title={t('play.fresh.title')}
              {...(fresh
                ? {
                    hint: t('play.fresh.body', { area: t(`play.quick.names.${fresh}`) }),
                    suggested: fresh,
                  }
                : { hint: t('play.fresh.startBody') })}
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
