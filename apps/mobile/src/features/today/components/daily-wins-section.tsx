import type { QuestId } from '@fitness/core';
import { useRouter } from 'expo-router';

import { useSetMood, useTodayCheckIn, useTodayPlan } from '@/features/plan';

import { useTodayExtras } from '../hooks/use-today-extras';
import { useTodayProgress } from '../hooks/use-today-progress';
import { CheckInCard } from './check-in-card';
import { QuestsCard } from './quests-card';

/**
 * The daily check-in and quests, moved off Today so Today keeps one job. Shown on Progress,
 * next to the level they feed.
 */
export function DailyWinsSection() {
  const router = useRouter();
  const plan = useTodayPlan();
  const checkIn = useTodayCheckIn();
  const { setMood } = useSetMood();
  const progress = useTodayProgress(plan.data?.id);
  const mood = checkIn.data?.mood ?? null;
  const extras = useTodayExtras({
    plan: plan.data,
    isPlanDone: progress.isPlanDone,
    hasCheckedIn: mood !== null,
    waterMl: progress.drinkMl,
  });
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
    <>
      <CheckInCard mood={mood} sessionsLast48h={extras.sessionsLast48h} onMood={setMood} />
      <QuestsCard quests={extras.quests} onOpen={openQuest} />
    </>
  );
}
