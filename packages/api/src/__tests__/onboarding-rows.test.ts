import type { TrainingProfile } from '@fitness/core';

import type { Database } from '../database.types';
import {
  adminAnalyticsSchema,
  parseDailyCheckInRow,
  parseTrainingProfileRow,
  toDailyCheckInRow,
  toTrainingProfileRow,
} from '../onboarding';

const profile: TrainingProfile = {
  id: '00000000-0000-4000-8000-00000000000a',
  displayName: 'Ali',
  goal: 'buildMuscle',
  birthYear: 2002,
  heightCm: 175,
  sex: null,
  experience: 'new',
  place: 'home',
  equipment: ['dumbbells', 'bands'],
  gymKit: null,
  trainingDays: [0, 2, 4],
  sessionMinutes: 30,
  focusMuscles: ['chest'],
  avoidMuscles: ['lowerBack'],
  diet: 'halal',
  isFasting: true,
  coachStyle: 'hype',
  planStartedOn: '2026-11-30',
  onboardedAt: Date.parse('2026-12-03T06:00:00.000Z'),
};

describe('training profile rows', () => {
  it('round-trips through the row shape', () => {
    expect(parseTrainingProfileRow(toTrainingProfileRow(profile))).toEqual(profile);
  });
  it('is a valid insert for the generated table type', () => {
    const insert: Database['public']['Tables']['training_profiles']['Insert'] =
      toTrainingProfileRow(profile);
    expect(insert.goal).toBe('buildMuscle');
  });
  it('rejects unknown muscles and empty schedules', () => {
    const row = toTrainingProfileRow(profile);
    expect(() => parseTrainingProfileRow({ ...row, focus_muscles: ['wings'] })).toThrow();
    expect(() => parseTrainingProfileRow({ ...row, training_days: [] })).toThrow();
  });
  it('keeps the gym kit and rejects kit it does not know', () => {
    const withKit = { ...profile, place: 'gym' as const, gymKit: ['dumbbell', 'cable'] as const };
    expect(parseTrainingProfileRow(toTrainingProfileRow(withKit)).gymKit).toEqual([
      'dumbbell',
      'cable',
    ]);
    const row = toTrainingProfileRow(profile);
    expect(() => parseTrainingProfileRow({ ...row, gym_kit: ['jetpack'] })).toThrow();
  });
  it('reads rows saved before the gym kit question as "not asked yet"', () => {
    const older: Partial<ReturnType<typeof toTrainingProfileRow>> = toTrainingProfileRow(profile);
    delete older.gym_kit;
    expect(parseTrainingProfileRow(older).gymKit).toBeNull();
  });
});

describe('check-in rows', () => {
  const checkIn = {
    id: '80000000-0000-4000-8000-000000000001',
    day: '2026-12-03',
    mood: 3 as const,
    movedWorkout: false,
    place: 'home' as const,
    isPlanOff: true,
  };
  it('round-trips and rejects a bad mood or place', () => {
    expect(parseDailyCheckInRow(toDailyCheckInRow(checkIn))).toEqual(checkIn);
    expect(() => parseDailyCheckInRow({ ...toDailyCheckInRow(checkIn), mood: 7 })).toThrow();
    expect(() =>
      parseDailyCheckInRow({ ...toDailyCheckInRow(checkIn), training_place: 'moon' }),
    ).toThrow();
  });
  it('reads rows saved before the place existed as the usual place', () => {
    const older: Partial<ReturnType<typeof toDailyCheckInRow>> = toDailyCheckInRow(checkIn);
    delete older.training_place;
    expect(parseDailyCheckInRow(older).place).toBeNull();
  });
  it('reads rows saved before the weekly planner as keeping the generated workout', () => {
    const older: Partial<ReturnType<typeof toDailyCheckInRow>> = toDailyCheckInRow(checkIn);
    delete older.plan_off;
    expect(parseDailyCheckInRow(older).isPlanOff).toBe(false);
  });
});

describe('admin analytics', () => {
  it('parses the RPC result', () => {
    const parsed = adminAnalyticsSchema.parse({
      funnel: { signed_up: 10, onboarded: 8, first_workout: 5, three_workouts: 2 },
      cohorts: [{ week: '2026-11-23', size: 4, retained: [3, 2] }],
      features_7d: { workouts: 5, meals: 4, water: 3, weight: 2, coach: 1, check_ins: 6 },
      coach_messages_7d: 12,
      active_users_7d: 6,
    });
    expect(parsed.cohorts[0]?.retained).toEqual([3, 2]);
  });
});
