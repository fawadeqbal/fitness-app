import { ListGroup, ListRow, Screen, Section, Toast } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { HealthCard } from '@/features/health';
import { NutritionTotals } from '@/features/nutrition';
import { useTodayPlan } from '@/features/plan';
import { useLatestBodyWeight } from '@/features/progress';
import { useUndoable } from '@/hooks/use-undoable';

import { ActivityRingsCard } from '../components/activity-rings-card';
import { useActivityRings } from '../hooks/use-activity-rings';
import { useTodayProgress } from '../hooks/use-today-progress';

/**
 * Your day: the small numbers that used to crowd Today, one tap away. The rings, food and water
 * against their goals (with the water cups), sleep and weight from Health Connect, and the way to streaks and the gym.
 */
export function YourDayScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const plan = useTodayPlan();
  const progress = useTodayProgress(plan.data?.id);
  const activityToday = useActivityRings(progress.moveMin);
  const latestWeight = useLatestBodyWeight();
  const { toast, run } = useUndoable();
  return (
    <Screen
      title={t('look.yourDay.title')}
      onBack={router.back}
      backLabel={t('common.back')}
      toast={
        toast ? (
          <Toast
            message={toast.message}
            icon="check"
            action={{ label: t('common.undo'), onPress: toast.onUndo }}
          />
        ) : undefined
      }
    >
      <Section title={t('look.yourDay.activity')} subtitle={t('look.yourDay.subtitle')}>
        <ActivityRingsCard today={activityToday} />
      </Section>
      <Section title={t('look.yourDay.food')}>
        <NutritionTotals run={run} />
      </Section>
      <HealthCard
        latestWeight={latestWeight}
        onSeeHistory={() => router.push('/(tabs)/progress')}
      />
      <Section title={t('look.yourDay.more')}>
        <ListGroup>
          <ListRow
            isFlat
            icon="streak"
            title={t('look.yourDay.progress')}
            onPress={() => router.push('/(tabs)/progress')}
            testID="your-day-progress"
          />
          <ListRow
            isFlat
            icon="gym"
            title={t('look.yourDay.gym')}
            onPress={() => router.push('/gym-kit')}
            testID="your-day-gym"
          />
          <ListRow
            isFlat
            icon="goal"
            title={t('look.yourDay.goals')}
            onPress={() => router.push('/eat/goals')}
          />
        </ListGroup>
      </Section>
      <Section title={t('layout.today.shortcuts')}>
        <ListGroup>
          <ListRow
            isFlat
            icon="calendar"
            title={t('planner.open')}
            onPress={() => router.push('/plan')}
            testID="plan-ahead"
          />
          <ListRow
            isFlat
            icon="add"
            title={t('logAnytime.open')}
            onPress={() => router.push('/log')}
            testID="log-anytime"
          />
          <ListRow
            isFlat
            icon="trophy"
            title={t('motivation.challenges.title')}
            onPress={() => router.push('/challenges')}
            testID="challenges"
          />
        </ListGroup>
      </Section>
    </Screen>
  );
}
