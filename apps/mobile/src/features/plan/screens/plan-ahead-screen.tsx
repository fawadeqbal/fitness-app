import { addDays, type TrainingSpot } from '@fitness/core';
import { EmptyState, ErrorState, Screen, Skeleton, Stack, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { now } from '@/lib/clock';
import { localIsoDate } from '@/lib/day';

import { PlannedDayCard } from '../components/planned-day-card';
import { usePlanAhead } from '../hooks/use-plans';
import { useUpdateCheckIn } from '../hooks/use-plan-settings';

/** YYYY-MM-DD as a local date (not UTC midnight), for display. */
const localDate = (isoDate: string): Date => {
  const [year = 0, month = 1, day = 1] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
};

/**
 * Today, tomorrow and the rest of the week: pick home or gym per day, and open any move to
 * learn how to do it (3D body, steps, mistakes, coach tip) before the session.
 */
export function PlanAheadScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const ahead = usePlanAhead();
  const updateCheckIn = useUpdateCheckIn();
  const today = localIsoDate(now());
  const labelFor = (day: string) => {
    if (day === today) return t('planAhead.today');
    if (day === addDays(today, 1)) return t('planAhead.tomorrow');
    return localDate(day).toLocaleDateString(i18n.language, {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
    });
  };
  const setPlace = (day: string, place: TrainingSpot) => updateCheckIn.mutate({ day, place });

  return (
    <Screen title={t('planAhead.title')} onBack={router.back} backLabel={t('common.back')}>
      <Text variant="body" tone="secondary">
        {t('planAhead.intro')}
      </Text>
      {ahead.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={6} /> : null}
      {ahead.isError ? (
        <ErrorState
          message={t('planAhead.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => void ahead.refetch()}
        />
      ) : null}
      {ahead.isSuccess && ahead.data.length === 0 ? (
        <EmptyState
          icon="calendar"
          title={t('planAhead.emptyTitle')}
          body={t('planAhead.emptyBody')}
          action={{ label: t('planAhead.emptyAction'), onPress: () => router.push('/onboarding') }}
        />
      ) : null}
      {ahead.isSuccess ? (
        <Stack gap="md">
          {ahead.data.map((day) => (
            <PlannedDayCard
              key={day.day}
              day={day}
              label={labelFor(day.day)}
              onPlace={setPlace}
              onTechnique={(exerciseId) =>
                router.push({ pathname: '/exercise/[exerciseId]', params: { exerciseId } })
              }
              onPreview={(planId) =>
                router.push({ pathname: '/workout/preview/[planId]', params: { planId } })
              }
            />
          ))}
        </Stack>
      ) : null}
    </Screen>
  );
}
