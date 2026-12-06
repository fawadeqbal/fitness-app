import { currentItem, restRemainingSec, toClock } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { MiniPlayer } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { MS_PER_SEC, now } from '@/lib/clock';

import { useActiveWorkoutStore } from '../store/active-workout-store';

/**
 * The workout you left mid-way, docked above the tab bar: the exercise, the set and the live
 * rest clock. One tap goes back into the player exactly where you were.
 */
export function ActiveWorkoutDock() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const plan = useActiveWorkoutStore((store) => store.plan);
  const state = useActiveWorkoutStore((store) => store.state);
  const dispatch = useActiveWorkoutStore((store) => store.dispatch);
  const [clockMs, setClockMs] = useState(now);
  const isResting = state.status === 'resting';

  // The rest clock is a subscription to time; it also moves the machine on when rest is over.
  useEffect(() => {
    if (!isResting || !plan) return undefined;
    const id = setInterval(() => {
      const at = now();
      setClockMs(at);
      dispatch(plan, { type: 'TICK', now: at });
    }, MS_PER_SEC);
    return () => clearInterval(id);
  }, [dispatch, isResting, plan]);

  if (!plan || (state.status !== 'working' && state.status !== 'resting')) return null;
  const item = currentItem(plan, state);
  if (!item) return null;
  const locale = i18n.language as Locale;
  const title = `${item.exercise.name[locale]} · ${t('player.setOf', {
    current: state.cursor.setNumber,
    total: item.sets,
  })}`;
  const timer = isResting ? toClock(restRemainingSec(state, clockMs)) : null;
  const status = timer ? `${t('player.rest')} ${timer}` : t('muscleMap.player.lifting');
  return (
    <MiniPlayer
      title={title}
      timer={timer}
      statusLabel={t('muscleMap.player.lifting')}
      accessibilityLabel={t('muscleMap.player.miniA11y', { title, status })}
      onPress={() => router.push({ pathname: '/workout/[planId]', params: { planId: plan.id } })}
    />
  );
}
