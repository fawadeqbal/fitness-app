import { freshAreaToSuggest } from '@fitness/core';
import {
  Button,
  Card,
  ErrorState,
  IconButton,
  Pill,
  PosterCard,
  Screen,
  ScreenHeader,
  Skeleton,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { PopularRail, useExercises } from '@/features/library';
import { OfflineNotice } from '@/features/offline';
import {
  QuickStartRail,
  useTodayCheckIn,
  useTodayPlan,
  useTrainingProfile,
  useUpdateCheckIn,
} from '@/features/plan';
import { useActivitySummary } from '@/features/progress';
import { SyncBadge } from '@/features/workout-player';
import { now } from '@/lib/clock';
import { localHour } from '@/lib/day';
import { useIsOnline } from '@/lib/query-network';

import { TodayWorkoutCard } from '../components/today-workout-card';
import { useTodayProgress } from '../hooks/use-today-progress';

// eslint-disable-next-line @typescript-eslint/no-require-imports -- Metro image asset
const BODY_PICTURE: number = require('../../../../assets/body-front.jpg');

const AFTERNOON_HOUR = 12;
const EVENING_HOUR = 17;

const greetingKey = (hour: number) =>
  hour < AFTERNOON_HOUR ? 'morning' : hour < EVENING_HOUR ? 'afternoon' : 'evening';

/**
 * "What should I do now?", image-led: today's workout as a picture card (or quick workouts on rest
 * days and after it is done), the way into the Body tab and the popular moves. The small numbers
 * (rings, food and water, sleep and weight) are one tap away on Your day; streak, level, check-in
 * and the week live on Progress.
 */
export function TodayScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const profile = useTrainingProfile();
  const plan = useTodayPlan();
  const checkIn = useTodayCheckIn();
  const updateCheckIn = useUpdateCheckIn();
  const summary = useActivitySummary();
  const isOnline = useIsOnline();
  const progress = useTodayProgress(plan.data?.id);
  const exercises = useExercises();
  const isMoved = checkIn.data?.movedWorkout ?? false;
  const at = now();
  const date = new Date(at).toLocaleDateString(i18n.language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const name = profile.data?.displayName;
  const title = name
    ? t(`todayExtras.greeting.${greetingKey(localHour(at))}`, { name })
    : t('today.greetingAnonymous');
  const fresh = summary.isPending || summary.isError ? null : freshAreaToSuggest(summary.heat);

  return (
    <Screen
      header={
        <ScreenHeader
          subtitle={date}
          title={title}
          actions={
            <>
              <Button
                label={t('look.yourDay.open')}
                accessibilityHint={t('look.yourDay.openHint')}
                variant="secondary"
                size="sm"
                leadingIcon="today"
                onPress={() => router.push('/your-day')}
                testID="open-your-day"
              />
              <IconButton
                icon="account"
                accessibilityLabel={t('you.open')}
                onPress={() => router.push('/account')}
              />
            </>
          }
        />
      }
    >
      <OfflineNotice message={t('sync.offline')} />
      {profile.data?.isFasting ? (
        <Pill tone="xp" icon="earlyBird">
          {t('todayExtras.fasting')}
        </Pill>
      ) : null}
      {/* Only while something waits to sync; offline, the notice above says it. */}
      {isOnline ? <SyncBadge isQuietWhenSaved /> : null}
      {plan.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={4} /> : null}
      {plan.isError ? (
        <Card>
          <ErrorState
            message={t('today.loadError')}
            retryLabel={t('common.retry')}
            onRetry={() => void plan.refetch()}
          />
        </Card>
      ) : null}
      {plan.isSuccess ? (
        <TodayWorkoutCard
          plan={plan.data}
          isDone={progress.isPlanDone}
          isMoved={isMoved}
          onStart={(planId) => router.push({ pathname: '/workout/[planId]', params: { planId } })}
          onPreview={(planId) =>
            router.push({ pathname: '/workout/preview/[planId]', params: { planId } })
          }
          onMoveToTomorrow={() => updateCheckIn.mutate({ movedWorkout: true })}
          onUndoMove={() => updateCheckIn.mutate({ movedWorkout: false })}
        />
      ) : null}
      {plan.isSuccess && (plan.data === null || progress.isPlanDone || isMoved) ? (
        <QuickStartRail
          title={t(progress.isPlanDone ? 'play.quick.doneTitle' : 'play.quick.restTitle')}
          {...(fresh ? { suggested: fresh } : {})}
        />
      ) : null}
      <PosterCard
        picture={BODY_PICTURE}
        title={t('look.today.byMuscle')}
        subtitle={t('look.today.byMuscleSub')}
        onPress={() => router.push('/(tabs)/body')}
        testID="today-body"
      />
      {exercises.isSuccess ? (
        <PopularRail exercises={exercises.data} title={t('look.today.popular')} />
      ) : null}
    </Screen>
  );
}
