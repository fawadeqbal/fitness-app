import { freshestArea, type QuestId } from '@fitness/core';
import {
  ErrorState,
  IconButton,
  ListGroup,
  ListRow,
  Pill,
  Screen,
  ScreenHeader,
  Section,
  Skeleton,
  Stack,
  Toast,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { HealthCard } from '@/features/health';
import {
  QuickStartRail,
  useSetMood,
  useTodayCheckIn,
  useTodayPlan,
  useTrainingProfile,
  useUpdateCheckIn,
} from '@/features/plan';
import { SyncBadge } from '@/features/workout-player';
import { useUndoable } from '@/hooks/use-undoable';
import { now } from '@/lib/clock';
import { localHour } from '@/lib/day';
import { FEATURES } from '@/lib/feature-flags';

import { CheckInCard } from '../components/check-in-card';
import { CoachTipCard } from '../components/coach-tip-card';
import { FuelCard } from '../components/fuel-card';
import { ActivityRingsCard } from '../components/activity-rings-card';
import { QuestsCard } from '../components/quests-card';
import { TodayWorkoutCard } from '../components/today-workout-card';
import { WeekCard } from '../components/week-card';
import { WeeklySummaryCard } from '../components/weekly-summary-card';
import { useActivityRings } from '../hooks/use-activity-rings';
import { useTodayExtras } from '../hooks/use-today-extras';
import { useTodayProgress } from '../hooks/use-today-progress';

const AFTERNOON_HOUR = 12;
const EVENING_HOUR = 17;

const greetingKey = (hour: number) =>
  hour < AFTERNOON_HOUR ? 'morning' : hour < EVENING_HOUR ? 'afternoon' : 'evening';

/**
 * "What should I do now?" One primary action first (today's workout, or quick workouts on rest
 * days and after it is done), then sections in the order people think about their day: the
 * rings, the body (Health Connect), how they feel, quests, the week, and shortcuts.
 */
export function TodayScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const profile = useTrainingProfile();
  const plan = useTodayPlan();
  const checkIn = useTodayCheckIn();
  const updateCheckIn = useUpdateCheckIn();
  const { setMood } = useSetMood();
  const { toast, run } = useUndoable();
  const progress = useTodayProgress(plan.data?.id);
  const isMoved = checkIn.data?.movedWorkout ?? false;
  const extras = useTodayExtras({
    plan: plan.data,
    isPlanDone: progress.isPlanDone,
    hasCheckedIn: checkIn.data?.mood !== null && checkIn.data?.mood !== undefined,
    waterMl: progress.drinkMl,
  });
  const activity = useActivityRings(
    progress.moveMin,
    extras.summary.isPending || extras.summary.isError ? undefined : extras.summary.minutesByDay,
  );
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
  const { summary } = extras;

  const moveToTomorrow = () =>
    run(
      t('todayExtras.movedToast'),
      () => updateCheckIn.mutate({ movedWorkout: true }),
      () => updateCheckIn.mutate({ movedWorkout: false }),
    );
  const openQuest = (quest: QuestId) => {
    if (quest === 'workout' && plan.data) {
      router.push({ pathname: '/workout/[planId]', params: { planId: plan.data.id } });
    } else if (quest === 'meals') {
      router.push('/eat/log');
    } else if (quest === 'water') {
      router.push('/(tabs)/eat');
    }
  };

  return (
    <Screen
      header={
        <ScreenHeader
          subtitle={date}
          title={title}
          actions={
            <IconButton
              icon="account"
              accessibilityLabel={t('you.open')}
              onPress={() => router.push('/account')}
            />
          }
        />
      }
      {...(toast
        ? {
            toast: (
              <Toast
                message={toast.message}
                icon="event"
                action={{ label: t('common.undo'), onPress: toast.onUndo }}
              />
            ),
          }
        : {})}
    >
      <Stack direction="row" gap="sm" wrap>
        {!summary.isPending && !summary.isError ? (
          <>
            <Pill tone="move" icon="streak">
              {t('today.streak', { count: summary.streak })}
            </Pill>
            <Pill tone="brand" icon="star">
              {t('today.level', { level: summary.level.level })}
            </Pill>
          </>
        ) : null}
        {profile.data?.isFasting ? (
          <Pill tone="xp" icon="earlyBird">
            {t('todayExtras.fasting')}
          </Pill>
        ) : null}
        <SyncBadge />
      </Stack>
      {plan.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={4} /> : null}
      {plan.isError ? (
        <ErrorState
          message={t('today.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => void plan.refetch()}
        />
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
          onMoveToTomorrow={moveToTomorrow}
          onUndoMove={() => updateCheckIn.mutate({ movedWorkout: false })}
        />
      ) : null}
      {plan.isSuccess && (plan.data === null || progress.isPlanDone || isMoved) ? (
        <QuickStartRail
          title={t(progress.isPlanDone ? 'play.quick.doneTitle' : 'play.quick.restTitle')}
          hint={t(progress.isPlanDone ? 'play.quick.doneHint' : 'play.quick.restHint')}
          {...(summary.isPending || summary.isError
            ? {}
            : { suggested: freshestArea(summary.heat) })}
        />
      ) : null}
      <Section title={t('today.rings.activity')}>
        <ActivityRingsCard
          today={activity.today}
          week={activity.week}
          needsHealth={activity.needsHealth}
        />
      </Section>
      <HealthCard onSeeHistory={() => router.push('/(tabs)/progress')} />
      <Section title={t('today.rings.fuel')}>
        <FuelCard
          eatKcal={progress.eatKcal}
          drinkMl={progress.drinkMl}
          goals={progress.goals}
          onOpen={() => router.push('/(tabs)/eat')}
        />
      </Section>
      <Section title={t('layout.today.feel')}>
        <CheckInCard
          mood={checkIn.data?.mood ?? null}
          sessionsLast48h={extras.sessionsLast48h}
          onMood={setMood}
        />
        <CoachTipCard
          tip={extras.tip}
          {...(FEATURES.isCoachOn ? { onPress: () => router.push('/(tabs)/coach') } : {})}
        />
      </Section>
      <QuestsCard quests={extras.quests} onOpen={openQuest} />
      {!summary.isPending && !summary.isError && profile.data ? (
        <WeekCard
          minutesByDay={summary.minutesByDay}
          trainingDays={profile.data.trainingDays}
          at={at}
        >
          {summary.weeklySummary ? <WeeklySummaryCard summary={summary.weeklySummary} /> : null}
        </WeekCard>
      ) : null}
      <Section title={t('layout.today.shortcuts')}>
        <ListGroup>
          <ListRow
            isFlat
            icon="calendar"
            title={t('planner.open')}
            subtitle={t('planner.openBody')}
            onPress={() => router.push('/plan')}
            testID="plan-ahead"
          />
          <ListRow
            isFlat
            icon="add"
            title={t('logAnytime.open')}
            subtitle={t('logAnytime.openBody')}
            onPress={() => router.push('/log')}
            testID="log-anytime"
          />
          <ListRow
            isFlat
            icon="trophy"
            title={t('motivation.challenges.title')}
            subtitle={t('layout.today.challengesBody')}
            onPress={() => router.push('/challenges')}
            testID="challenges"
          />
        </ListGroup>
      </Section>
    </Screen>
  );
}
