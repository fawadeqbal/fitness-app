import { ACTIVITY_GOALS, activeMinutes, activityProgress, type ActivityDay } from '@fitness/core';
import { ActivityRings, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useHealthAccess, useHealthTotalsToday } from '@/features/health';
import { now } from '@/lib/clock';
import { startOfLocalDay } from '@/lib/day';

import { useSessionsSince, useSetsSince } from '../hooks/use-workout-log';

/**
 * Today's Activity rings after the workout, Apple Fitness style, with each ring's number under
 * them (never colour alone). Exercise counts today's workouts or Health Connect, whichever is
 * more; Move and Steps come from the same shared Health Connect read as Today.
 */
export function FinishRings() {
  const { t, i18n } = useTranslation();
  const at = now();
  const dayStart = startOfLocalDay(at);
  const sessions = useSessionsSince(dayStart).data ?? [];
  const sets = useSetsSince(dayStart).data ?? [];
  const access = useHealthAccess();
  const totals = useHealthTotalsToday();
  const granted = access.data?.availability === 'available' ? access.data.granted : [];
  const format = (value: number) => Math.round(value).toLocaleString(i18n.language);
  const day: ActivityDay = {
    dayStart,
    moveKcal: granted.includes('activeCalories') ? (totals.activeCalories ?? 0) : null,
    exerciseMin: Math.round(Math.max(activeMinutes(sessions, sets, at), totals.exercise ?? 0)),
    steps: granted.includes('steps') ? (totals.steps ?? 0) : null,
  };
  const rows = [
    { key: 'move', tone: 'move', value: day.moveKcal, goal: ACTIVITY_GOALS.moveKcal },
    { key: 'exercise', tone: 'eat', value: day.exerciseMin, goal: ACTIVITY_GOALS.exerciseMin },
    { key: 'steps', tone: 'drink', value: day.steps, goal: ACTIVITY_GOALS.steps },
  ] as const;
  const shown = (value: number | null) => (value === null ? '–' : format(value));
  return (
    <Stack gap="sm" align="center" testID="finish-rings">
      <ActivityRings
        {...activityProgress(day)}
        accessibilityLabel={t('today.rings.activityA11y', {
          move: day.moveKcal === null ? t('today.rings.noData') : format(day.moveKcal),
          moveGoal: format(ACTIVITY_GOALS.moveKcal),
          exercise: format(day.exerciseMin),
          exerciseGoal: format(ACTIVITY_GOALS.exerciseMin),
          steps: day.steps === null ? t('today.rings.noData') : format(day.steps),
          stepsGoal: format(ACTIVITY_GOALS.steps),
        })}
      />
      <Stack direction="row" gap="lg" justify="center">
        {rows.map((row) => (
          <Stack key={row.key} align="center">
            <Text variant="captionStrong" tone={row.tone}>
              {t(`today.rings.${row.key}`)}
            </Text>
            <Text variant="labelStrong">{`${shown(row.value)} / ${format(row.goal)}`}</Text>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}
