import { ErrorState, IconButton, Screen, Skeleton, Stack, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ChallengesCard } from '@/features/motivation';
import { useTodayPlan } from '@/features/plan';
import { SyncBadge } from '@/features/workout-player';
import { now } from '@/lib/clock';

import { DayRingsCard } from '../components/day-rings-card';
import { TodayWorkoutCard } from '../components/today-workout-card';
import { useTodayProgress } from '../hooks/use-today-progress';

/** Daily dashboard: greeting, rings, and one primary action (start today's workout). */
export function TodayScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const plan = useTodayPlan();
  const progress = useTodayProgress(plan.data?.id);
  const date = new Date(now()).toLocaleDateString(i18n.language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <Screen>
      <Stack direction="row" gap="md" align="start">
        <Stack gap="xs" grow>
          <Text variant="label" tone="secondary">
            {date}
          </Text>
          <Text variant="headline" accessibilityRole="header">
            {t('today.greetingAnonymous')}
          </Text>
          <SyncBadge />
        </Stack>
        <IconButton
          icon="account"
          accessibilityLabel={t('account.open')}
          onPress={() => router.push('/account')}
        />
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
          onStart={(planId) => router.push({ pathname: '/workout/[planId]', params: { planId } })}
        />
      ) : null}
      <DayRingsCard
        moveMin={progress.moveMin}
        eatKcal={progress.eatKcal}
        drinkMl={progress.drinkMl}
        goals={progress.goals}
      />
      <ChallengesCard />
    </Screen>
  );
}
