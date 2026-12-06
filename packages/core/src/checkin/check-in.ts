import { addDays, weekdayOf } from '../onboarding/plan-generator';
import type { TrainingSpot, Weekday } from '../onboarding/profile';
import type { WorkoutPlan } from '../workout/types';

/** 0 Rough, 1 Low, 2 Okay, 3 Good, 4 Great. */
export type Mood = 0 | 1 | 2 | 3 | 4;
export const MOODS: readonly Mood[] = [0, 1, 2, 3, 4];
export const MOOD_KEYS = ['rough', 'low', 'okay', 'good', 'great'] as const;
export type MoodKey = (typeof MOOD_KEYS)[number];
export const moodKey = (mood: Mood): MoodKey => MOOD_KEYS[mood] ?? 'okay';

/**
 * One row per person per day: how they feel, whether they moved the workout to tomorrow, and
 * where they will train. Rows for future days are fine: that is how people plan ahead.
 */
export interface DailyCheckIn {
  /** Client UUID (offline sync). */
  readonly id: string;
  /** YYYY-MM-DD, local. */
  readonly day: string;
  readonly mood: Mood | null;
  readonly movedWorkout: boolean;
  /** Home or gym for this day, or null for the person's usual place. */
  readonly place: TrainingSpot | null;
  /** The person took the generated workout off this day (removed it, or edited or moved a copy). */
  readonly isPlanOff: boolean;
}

const byDay = (checkIns: readonly DailyCheckIn[], day: string) =>
  checkIns.find((checkIn) => checkIn.day === day);

/**
 * Which day's planned workout to show on `today`. Moving today's workout makes today a rest day
 * and hands the workout to tomorrow, where it replaces whatever was planned. A day whose
 * generated workout the person took off shows none.
 */
export const scheduledPlanDate = (
  trainingDays: readonly Weekday[],
  checkIns: readonly DailyCheckIn[],
  today: string,
): string | null => {
  const checkIn = byDay(checkIns, today);
  if (checkIn?.movedWorkout || checkIn?.isPlanOff) return null;
  const yesterday = addDays(today, -1);
  if (byDay(checkIns, yesterday)?.movedWorkout && trainingDays.includes(weekdayOf(yesterday))) {
    return yesterday;
  }
  return trainingDays.includes(weekdayOf(today)) ? today : null;
};

const EASY_MOVES = 3;
const EASY_SETS = 2;
const LOAD_FACTOR: Readonly<Record<Mood, number>> = { 0: 0.8, 1: 0.9, 2: 1, 3: 1, 4: 1 };

const roundToHalf = (kg: number): number => Math.round(kg * 2) / 2;

/**
 * Today's plan, adjusted to how the person feels (kind defaults: rest counts too).
 * Rough: a short, easy session. Low: 10% lighter. Okay and better: as planned.
 */
export const adaptPlanForMood = (plan: WorkoutPlan, mood: Mood | null): WorkoutPlan => {
  if (mood === null || LOAD_FACTOR[mood] === 1) return plan;
  const factor = LOAD_FACTOR[mood];
  const items = (mood === 0 ? plan.items.slice(0, EASY_MOVES) : plan.items).map((item) => ({
    ...item,
    sets: mood === 0 ? Math.min(item.sets, EASY_SETS) : item.sets,
    targetWeightKg: item.targetWeightKg === null ? null : roundToHalf(item.targetWeightKg * factor),
  }));
  const minutes =
    mood === 0
      ? Math.max(1, Math.round((plan.estimatedMinutes * items.length) / plan.items.length / 2))
      : plan.estimatedMinutes;
  return { ...plan, items, estimatedMinutes: minutes };
};

export type ReadinessBand = 'ready' | 'steady' | 'easy';

const READINESS_BASE = 75;
const MOOD_EFFECT: Readonly<Record<Mood, number>> = { 0: -35, 1: -18, 2: 0, 3: 8, 4: 15 };
const PER_RECENT_SESSION = 8;
const READINESS_MIN = 15;
const READINESS_MAX = 100;
const READY_FROM = 70;
const STEADY_FROM = 45;

/**
 * A simple readiness score from how the person feels and how hard they trained in the last
 * two days. It is a nudge, not a measurement: no wearables are connected yet.
 */
export const readinessScore = (mood: Mood, sessionsLast48h: number): number =>
  Math.min(
    READINESS_MAX,
    Math.max(
      READINESS_MIN,
      READINESS_BASE + MOOD_EFFECT[mood] - PER_RECENT_SESSION * Math.max(0, sessionsLast48h),
    ),
  );

export const readinessBand = (score: number): ReadinessBand => {
  if (score >= READY_FROM) return 'ready';
  return score >= STEADY_FROM ? 'steady' : 'easy';
};
