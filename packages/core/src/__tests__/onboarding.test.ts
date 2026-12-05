import type { LibraryExercise } from '../library/exercises';
import {
  addDays,
  availableEquipment,
  dateOfAutoPlan,
  planForDate,
  starterPlan,
  upcomingTrainingDates,
  weekdayOf,
} from '../onboarding/plan-generator';
import {
  ageFromBirthYear,
  birthYearFromAge,
  goalsForOnboarding,
  type TrainingProfile,
} from '../onboarding/profile';
import type { KitItem } from '../library/taxonomy';
import type { Equipment, MuscleId } from '../workout/types';
import { libraryExercise } from './fixtures';

const KIT_FOR: Readonly<Record<Equipment, KitItem[]>> = {
  none: [],
  dumbbells: ['dumbbell'],
  gym: ['machine'],
  bands: ['band'],
};

const move = (
  id: string,
  primary: MuscleId[],
  equipment: Equipment,
  level: LibraryExercise['level'] = 'beginner',
): LibraryExercise =>
  libraryExercise(id, {
    primaryMuscles: primary,
    equipment,
    level,
    kit: KIT_FOR[equipment],
    places: equipment === 'gym' ? ['gym'] : ['home', 'gym'],
  });

const CATALOGUE: LibraryExercise[] = [
  move('goblet-squat', ['quads', 'glutes'], 'dumbbells'),
  move('bodyweight-squat', ['quads', 'glutes'], 'none'),
  move('push-up', ['chest'], 'none'),
  move('db-bench', ['chest'], 'dumbbells', 'intermediate'),
  move('db-row', ['lats'], 'dumbbells'),
  move('lat-pulldown', ['lats'], 'gym'),
  move('glute-bridge', ['glutes'], 'none'),
  move('plank', ['abs'], 'none'),
  move('shoulder-press', ['shoulders'], 'dumbbells'),
  move('calf-raise', ['calves'], 'none'),
  move('rdl', ['hamstrings', 'glutes'], 'dumbbells', 'intermediate'),
];
const options = { isTimed: (id: string) => id === 'plank' };

// 2026-11-30 is a Monday; 2026-12-03 a Thursday.
const profile = (overrides: Partial<TrainingProfile> = {}): TrainingProfile => ({
  id: 'user-1',
  displayName: 'Ali',
  goal: 'buildMuscle',
  birthYear: 2002,
  heightCm: 175,
  sex: 'male',
  experience: 'new',
  place: 'home',
  equipment: ['dumbbells'],
  gymKit: null,
  trainingDays: [0, 2, 4],
  sessionMinutes: 30,
  focusMuscles: [],
  avoidMuscles: [],
  diet: 'halal',
  isFasting: false,
  coachStyle: 'calm',
  planStartedOn: '2026-11-30',
  onboardedAt: 0,
  ...overrides,
});

describe('dates', () => {
  it('knows weekdays with Monday as 0', () => {
    expect(weekdayOf('2026-11-30')).toBe(0);
    expect(weekdayOf('2026-12-03')).toBe(3);
    expect(weekdayOf('2026-12-06')).toBe(6);
  });
  it('adds days across months', () => {
    expect(addDays('2026-11-30', 2)).toBe('2026-12-02');
    expect(addDays('2026-12-01', -1)).toBe('2026-11-30');
  });
  it('lists the next training days', () => {
    expect(upcomingTrainingDates(profile(), '2026-12-03', 3)).toEqual([
      '2026-12-04',
      '2026-12-07',
      '2026-12-09',
    ]);
  });
});

describe('plan generation', () => {
  it('rests on days the person did not pick', () => {
    expect(planForDate(profile(), CATALOGUE, '2026-12-01', options)).toBeNull();
  });

  it('builds a deterministic plan with an id that rebuilds it', () => {
    const plan = planForDate(profile(), CATALOGUE, '2026-12-02', options);
    expect(plan).not.toBeNull();
    expect(plan?.id).toBe('auto-2026-12-02');
    expect(dateOfAutoPlan(plan?.id ?? '')).toBe('2026-12-02');
    expect(planForDate(profile(), CATALOGUE, '2026-12-02', options)).toEqual(plan);
    expect(plan?.programWeek).toBe(1);
    expect(plan?.programDay).toBe(2);
  });

  it('only uses kit the person has and moves at their level', () => {
    const plan = planForDate(profile(), CATALOGUE, '2026-11-30', options);
    const ids = plan?.items.map((item) => item.exercise.id) ?? [];
    expect(ids).not.toContain('lat-pulldown');
    expect(ids).not.toContain('db-bench');
    expect(ids).toContain('goblet-squat');
  });

  it('never loads sore or injured muscles', () => {
    const plan = planForDate(
      profile({ avoidMuscles: ['chest'] }),
      CATALOGUE,
      '2026-11-30',
      options,
    );
    expect(plan?.items.some((item) => item.exercise.primaryMuscles.includes('chest'))).toBe(false);
  });

  it('gives focus muscles a move first and an extra set', () => {
    const plan = planForDate(
      profile({ focusMuscles: ['shoulders'] }),
      CATALOGUE,
      '2026-11-30',
      options,
    );
    expect(plan?.items[0]?.exercise.id).toBe('shoulder-press');
    expect(plan?.items[0]?.sets).toBe(4);
  });

  it('logs holds in seconds and adds weight each week of the block', () => {
    const week1 = planForDate(profile(), CATALOGUE, '2026-11-30', options);
    const week2 = planForDate(profile(), CATALOGUE, '2026-12-07', options);
    expect(week1?.items.find((i) => i.exercise.id === 'plank')?.kind).toBe('timed');
    const squat1 = week1?.items.find((i) => i.exercise.id === 'goblet-squat')?.targetWeightKg;
    const squat2 = week2?.items.find((i) => i.exercise.id === 'goblet-squat')?.targetWeightKg;
    expect(squat1).toBe(6);
    expect(squat2).toBe(7);
    expect(week2?.programWeek).toBe(2);
  });

  it('fits the number of moves to the session length', () => {
    const short = planForDate(profile({ sessionMinutes: 15 }), CATALOGUE, '2026-11-30', options);
    const long = planForDate(
      profile({ sessionMinutes: 60, place: 'gym' }),
      CATALOGUE,
      '2026-11-30',
      options,
    );
    expect(short?.items).toHaveLength(3);
    expect(long?.items.length).toBeGreaterThan(5);
  });

  it('opens the gym and dumbbells to gym-goers', () => {
    expect([...availableEquipment({ place: 'gym', equipment: [] })].sort()).toEqual([
      'dumbbells',
      'gym',
      'none',
    ]);
    expect([...availableEquipment({ place: 'home', equipment: ['bands'] })].sort()).toEqual([
      'bands',
      'none',
    ]);
  });

  it('offers a short bodyweight starter', () => {
    const plan = starterPlan(CATALOGUE, options);
    expect(plan?.id).toBe('starter');
    expect(plan?.items.every((item) => item.targetWeightKg === null)).toBe(true);
    expect(plan?.estimatedMinutes).toBeLessThanOrEqual(6);
  });
});

describe('onboarding targets', () => {
  const now = Date.parse('2026-12-03T10:00:00Z');
  it('converts age and birth year', () => {
    expect(birthYearFromAge(24, now)).toBe(2002);
    expect(ageFromBirthYear(2002, now)).toBe(24);
  });

  it('averages both formulas when sex is not given, and never goes below the floor', () => {
    const body = { ageYears: 30, heightCm: 165, weightKg: 60 };
    const male = goalsForOnboarding({ goal: 'loseFat', sex: 'male', trainingDays: [0] }, body);
    const female = goalsForOnboarding({ goal: 'loseFat', sex: 'female', trainingDays: [0] }, body);
    const either = goalsForOnboarding({ goal: 'loseFat', sex: null, trainingDays: [0] }, body);
    expect(either.kcal).toBe(Math.round((male.kcal + female.kcal) / 2));
    expect(female.kcal).toBeGreaterThanOrEqual(1200);
    expect(male.kcal).toBeGreaterThanOrEqual(1500);
  });
});

describe('plans use only strength moves the person can do', () => {
  const lats = (id: string, extra: Partial<LibraryExercise>) =>
    libraryExercise(id, { primaryMuscles: ['lats'], ...extra });
  const catalogue = [
    lats('swim', { category: 'cardio' }),
    lats('pull-up', { kit: ['pullUpBar'] }),
    lats('db-row', { kit: ['dumbbell', 'bench'], equipment: 'dumbbells' }),
    libraryExercise('back-squat', {
      primaryMuscles: ['quads'],
      kit: ['barbell'],
      equipment: 'gym',
    }),
    libraryExercise('goblet-squat', {
      primaryMuscles: ['quads'],
      kit: ['kettlebell'],
      equipment: 'dumbbells',
    }),
  ];
  const picked = (p: TrainingProfile) =>
    planForDate(p, catalogue, '2026-11-30', options)?.items.map((item) => item.exercise.id) ?? [];

  it('skips cardio, home kit the person lacks and gym-only kit', () => {
    expect(picked(profile())).toEqual(['goblet-squat', 'db-row']);
  });

  it('uses owned home kit and everything at the gym', () => {
    expect(picked(profile({ equipment: ['pullUpBar'] }))).toEqual(['pull-up']);
    expect(picked(profile({ place: 'gym' }))).toContain('back-squat');
  });
});
