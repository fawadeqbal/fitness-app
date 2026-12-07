import {
  bestSets,
  compareWeeks,
  daysMeetingGoal,
  dayStreak,
  durationMin,
  EARLY_BIRD_BEFORE_HOUR,
  estimateTotalXp,
  levelForXp,
  MS_PER_DAY,
  muscleHeat,
  recentStreakWeeks,
  totalsByDay,
  weeklyStreak,
  weeklySummary,
  weekdayOf,
  type BadgeStats,
  type Weekday,
} from '@fitness/core';

import { useExercises } from '@/features/library';
import { useCheckIns, useTrainingProfile } from '@/features/plan';
import { useAllMeals, useAllWater, useNutritionGoals } from '@/features/nutrition';
import { useSessionsSince, useSetsSince } from '@/features/workout-player';
import { now } from '@/lib/clock';
import {
  calendarDayStarts,
  localHour,
  localIsoDate,
  startOfLocalDay,
  startOfLocalWeek,
  weekDayStarts,
} from '@/lib/day';

import { useWeights } from './use-weights';

/** Before onboarding: beginner programmes plan three sessions a week. */
export const PLANNED_SESSIONS_PER_WEEK = 3;
/** Before onboarding: Monday, Wednesday and Friday, matching the beginner programme. */
const DEFAULT_TRAINING_DAYS: readonly Weekday[] = [0, 2, 4];
const STREAK_STRIP_WEEKS = 4;
/** The training calendar on Progress: about three months. */
export const CALENDAR_WEEKS = 12;
/** Long enough for streaks, badges and records; older history stays on the server. */
const HISTORY_DAYS = 400;

const distinctDays = (timestamps: readonly number[]) =>
  new Set(timestamps.map(startOfLocalDay)).size;

/**
 * Everything the Progress tab and badges show, derived from the logs on every render
 * (rulebook: derived values are computed, never stored).
 */
export function useActivitySummary() {
  const at = now();
  const since = startOfLocalDay(at) - HISTORY_DAYS * MS_PER_DAY;
  const sessions = useSessionsSince(since);
  const sets = useSetsSince(since);
  const meals = useAllMeals();
  const water = useAllWater();
  const goals = useNutritionGoals();
  const weights = useWeights();
  const exercises = useExercises();
  const profile = useTrainingProfile();
  const checkIns = useCheckIns();
  const plannedPerWeek = profile.data?.trainingDays.length ?? PLANNED_SESSIONS_PER_WEEK;

  const queries = [sessions, sets, meals, water, goals, weights, exercises, checkIns];
  const isPending = queries.some((query) => query.isPending);
  const isError = queries.some((query) => query.isError);
  const refetch = () => queries.forEach((query) => void query.refetch());

  const finished = (sessions.data ?? []).filter((session) => session.finishedAt !== null);
  const allSets = sets.data ?? [];
  const weekStart = startOfLocalWeek(at);
  const sessionMinutes = finished.map((s) => ({
    at: s.startedAt,
    value: durationMin(s.startedAt, s.finishedAt ?? s.startedAt),
  }));
  const minutesByDay = totalsByDay(sessionMinutes, weekDayStarts(at));
  const calendarDays = totalsByDay(sessionMinutes, calendarDayStarts(at, CALENDAR_WEEKS));
  const lookup = (id: string) => exercises.data?.find((exercise) => exercise.id === id);
  const heat = muscleHeat(
    allSets.filter((set) => set.completedAt >= weekStart),
    lookup,
  );
  const waterGoal = goals.data?.goals.waterMl ?? Number.POSITIVE_INFINITY;
  const drinks = (water.data ?? []).map((w) => ({ at: w.loggedAt, value: w.amountMl }));
  const waterDays = [...new Set(drinks.map((drink) => startOfLocalDay(drink.at)))];
  const waterGoalDays = daysMeetingGoal(totalsByDay(drinks, waterDays), waterGoal);
  const daysWithMeals = distinctDays((meals.data ?? []).map((meal) => meal.loggedAt));
  const sessionStarts = finished.map((s) => s.startedAt);
  const streak = weeklyStreak(sessionStarts, plannedPerWeek, at);
  const streakWeeks = recentStreakWeeks(sessionStarts, plannedPerWeek, at, STREAK_STRIP_WEEKS);
  const trainingDayStreak = dayStreak({
    trainedDates: sessionStarts.map(localIsoDate),
    trainingDays: profile.data?.trainingDays.length
      ? profile.data.trainingDays
      : DEFAULT_TRAINING_DAYS,
    today: localIsoDate(at),
  });
  const weekly = weeklySummary({
    sessions: finished,
    sets: allSets,
    weekStart,
    now: at,
    today: weekdayOf(localIsoDate(at)),
    plannedPerWeek,
  });
  const records = bestSets(allSets);
  const setCount = (sessionId: string) =>
    allSets.filter((set) => set.sessionId === sessionId).length;
  const xp = estimateTotalXp({
    sessionSetCounts: finished.map((s) => setCount(s.id)),
    daysWithMeals,
    waterGoalDays,
    checkInDays: (checkIns.data ?? []).filter((checkIn) => checkIn.mood !== null).length,
  });

  const badgeStats: BadgeStats = {
    sessionsFinished: finished.length,
    weeklyStreak: streak,
    // A record counts once it beats an earlier attempt: a first-ever set is not a PR.
    personalRecords: records.filter((record) =>
      allSets.some(
        (set) => set.exerciseId === record.exerciseId && set.completedAt < record.achievedAt,
      ),
    ).length,
    earlyBirdSessions: finished.filter((s) => localHour(s.startedAt) < EARLY_BIRD_BEFORE_HOUR)
      .length,
    daysWithMeals,
    waterGoalDays,
    weighIns: weights.data?.length ?? 0,
    challengesCompleted: 0,
  };

  return {
    isPending,
    isError,
    refetch,
    streak,
    streakWeeks,
    dayStreak: trainingDayStreak,
    weeklySummary: weekly,
    plannedPerWeek,
    level: levelForXp(xp),
    workouts: finished.length,
    week: compareWeeks(finished, allSets, weekStart, at),
    minutesByDay,
    calendarDays,
    heat,
    records,
    badgeStats,
    exerciseName: (id: string) => lookup(id)?.name,
  };
}
