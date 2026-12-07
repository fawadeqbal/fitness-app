import type { DayTotal } from '../progress/daily';
import { DEFAULT_DAILY_GOALS } from '../workout/daily-goals';
import type { HealthDayValue } from './health-history';

/**
 * One day's Activity rings, Apple Fitness style: Move is active calories, Exercise is active
 * minutes, Steps is steps. null means no Health Connect data for that ring (not shared, or none).
 */
export interface ActivityDay {
  readonly dayStart: number;
  readonly moveKcal: number | null;
  readonly exerciseMin: number;
  readonly steps: number | null;
}

export interface ActivityGoals {
  readonly moveKcal: number;
  readonly exerciseMin: number;
  readonly steps: number;
}

export const ACTIVITY_GOALS: ActivityGoals = {
  moveKcal: DEFAULT_DAILY_GOALS.moveKcal,
  exerciseMin: DEFAULT_DAILY_GOALS.moveMin,
  steps: DEFAULT_DAILY_GOALS.steps,
};

/** 0 and up (past 1 the ring is closed); a ring with no data is 0. */
export const activityProgress = (day: ActivityDay, goals: ActivityGoals = ACTIVITY_GOALS) => ({
  move: (day.moveKcal ?? 0) / goals.moveKcal,
  exercise: day.exerciseMin / goals.exerciseMin,
  steps: (day.steps ?? 0) / goals.steps,
});

interface ActivitySeries {
  readonly activeCalories?: readonly HealthDayValue[] | undefined;
  readonly exercise?: readonly HealthDayValue[] | undefined;
  readonly steps?: readonly HealthDayValue[] | undefined;
}

const valueOn = (days: readonly HealthDayValue[] | undefined, dayStart: number) =>
  days?.find((day) => day.dayStart === dayStart)?.value ?? null;

/**
 * Pure: the rings for each day in `dayStarts` from Health Connect's daily series and the app's
 * own workout minutes. Exercise is whichever is more, the app's minutes or Health Connect's,
 * never both added, so a workout a watch also recorded counts once.
 */
export const activityDays = (
  dayStarts: readonly number[],
  health: ActivitySeries,
  appMinutes: readonly DayTotal[],
): ActivityDay[] =>
  dayStarts.map((dayStart) => ({
    dayStart,
    moveKcal: valueOn(health.activeCalories, dayStart),
    exerciseMin: Math.round(
      Math.max(
        appMinutes.find((day) => day.dayStart === dayStart)?.total ?? 0,
        valueOn(health.exercise, dayStart) ?? 0,
      ),
    ),
    steps: valueOn(health.steps, dayStart),
  }));
