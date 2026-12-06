import { EmptyState, ErrorState, Screen, Skeleton } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { usePlan } from '@/features/plan';

import { WorkoutPlayer } from '../components/workout-player';

/** Loads the plan, then hands over to the player. Loading, error and not-found states included. */
export function PlayerScreen({ planId }: { planId: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: plan, isPending, isError, refetch } = usePlan(planId);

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
  if (!plan) {
    return (
      <Screen>
        <EmptyState
          icon="train"
          title={t('errors.notFound')}
          body={t('today.restDay.body')}
          action={{ label: t('finish.done'), onPress: () => router.back() }}
        />
      </Screen>
    );
  }
  return (
    <WorkoutPlayer
      plan={plan}
      onExit={() => router.back()}
      onHide={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      onFinished={(sessionId) =>
        router.replace({ pathname: '/workout/finish', params: { sessionId } })
      }
    />
  );
}
