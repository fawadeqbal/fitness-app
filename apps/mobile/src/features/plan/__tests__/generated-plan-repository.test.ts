import {
  autoPlanId,
  customPlanId,
  defaultMove,
  quickPlanId,
  STARTER_PLAN_ID,
  type PlannedWorkout,
  type TrainingProfile,
} from '@fitness/core';

import { createTestRepositories } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import { createGeneratedPlanRepository } from '../api/generated-plan-repository';

const MONDAY = new Date(2026, 11, 7, 12).getTime();
const TUESDAY = new Date(2026, 11, 8, 12).getTime();

const PROFILE: TrainingProfile = {
  id: 'user-1',
  displayName: 'Ayesha',
  goal: 'buildMuscle',
  birthYear: 1998,
  heightCm: 165,
  sex: 'female',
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
  planStartedOn: '2026-12-07',
  onboardedAt: MONDAY,
};

const setup = async (clockAt: number) => {
  const repositories = createTestRepositories();
  const plans = createGeneratedPlanRepository({
    profiles: repositories.trainingProfiles,
    checkIns: repositories.checkIns,
    entries: repositories.plannedEntries,
    exercises: () => repositories.exercises.list(),
    clock: () => clockAt,
  });
  return { repositories, plans };
};

describe('generated plans', () => {
  it('has nothing before onboarding except the starter', async () => {
    const { plans } = await setup(MONDAY);
    expect(await plans.getToday(MONDAY)).toBeNull();
    expect((await plans.getById(STARTER_PLAN_ID))?.items.length).toBeGreaterThan(0);
  });

  it('plans training days only, and rebuilds the same plan from its id', async () => {
    const { repositories, plans } = await setup(MONDAY);
    await repositories.trainingProfiles.save(PROFILE);
    const today = await plans.getToday(MONDAY);
    expect(today?.id).toBe(autoPlanId('2026-12-07'));
    expect(await plans.getById(today?.id ?? '')).toEqual(today);
    expect(await plans.getToday(TUESDAY)).toBeNull();
    expect(await plans.getById('not-a-plan')).toBeNull();
  });

  it('moves a workout to tomorrow and lightens it on a rough day', async () => {
    const { repositories, plans } = await setup(TUESDAY);
    await repositories.trainingProfiles.save(PROFILE);
    const full = await plans.getById(autoPlanId('2026-12-07'));
    await repositories.checkIns.save({
      id: testUuid(1),
      day: '2026-12-07',
      mood: null,
      movedWorkout: true,
      place: null,
      isPlanOff: false,
    });
    await repositories.checkIns.save({
      id: testUuid(2),
      day: '2026-12-08',
      mood: 0,
      movedWorkout: false,
      place: null,
      isPlanOff: false,
    });
    const tuesday = await plans.getToday(TUESDAY);
    expect(tuesday?.id).toBe(autoPlanId('2026-12-07'));
    expect(tuesday?.items.length).toBeLessThanOrEqual(3);
    expect(tuesday?.items.length).toBeLessThan(full?.items.length ?? 0);
  });

  it('plans the week ahead, and a home day rebuilds as a home workout', async () => {
    const gymGoer = { ...PROFILE, place: 'both' as const, equipment: [] };
    const { repositories, plans } = await setup(MONDAY);
    await repositories.trainingProfiles.save(gymGoer);
    const week = await plans.getAhead(MONDAY, 7);
    expect(week.map((day) => day.plan !== null)).toEqual([
      true,
      false,
      true,
      false,
      true,
      false,
      false,
    ]);
    expect(week[0]?.spot).toBe('gym');
    await repositories.checkIns.save({
      id: testUuid(3),
      day: '2026-12-09',
      mood: 0,
      movedWorkout: false,
      place: 'home',
      isPlanOff: false,
    });
    const [, , wednesday] = await plans.getAhead(MONDAY, 7);
    expect(wednesday?.spot).toBe('home');
    expect(wednesday?.plan?.id).toBe(autoPlanId('2026-12-09', 'home'));
    expect(await plans.getById(wednesday?.plan?.id ?? '')).toEqual(wednesday?.plan);
  });

  it('only lightens today for mood, not the days ahead', async () => {
    const { repositories, plans } = await setup(MONDAY);
    await repositories.trainingProfiles.save(PROFILE);
    const before = await plans.getAhead(MONDAY, 3);
    await repositories.checkIns.save({
      id: testUuid(4),
      day: '2026-12-07',
      mood: 0,
      movedWorkout: false,
      place: null,
      isPlanOff: false,
    });
    const after = await plans.getAhead(MONDAY, 3);
    expect(after[0]?.plan?.items.length).toBeLessThan(before[0]?.plan?.items.length ?? 0);
    expect(after[2]?.plan).toEqual(before[2]?.plan);
  });

  it('builds a quick workout for an area any day, only after onboarding', async () => {
    const { repositories, plans } = await setup(TUESDAY);
    expect(await plans.getById(quickPlanId('legs'))).toBeNull();
    await repositories.trainingProfiles.save(PROFILE);
    const legs = await plans.getById(quickPlanId('legs'));
    expect(legs?.id).toBe('quick-legs');
    expect(legs?.items.length).toBeGreaterThan(0);
    expect(await plans.getById('quick-elbows')).toBeNull();
  });

  it('plays a workout the person built, and offers it on a day with no plan', async () => {
    const { repositories, plans } = await setup(TUESDAY);
    await repositories.trainingProfiles.save(PROFILE);
    const legDay: PlannedWorkout = {
      id: testUuid(10),
      day: '2026-12-08',
      kind: 'workout',
      name: 'Leg day',
      addedAt: TUESDAY,
      moves: [defaultMove('bodyweight-squat', 'reps'), defaultMove('glute-bridge', 'reps')],
    };
    await repositories.plannedEntries.save(legDay);
    const today = await plans.getToday(TUESDAY);
    expect(today?.id).toBe(customPlanId(legDay.id));
    expect(today?.name.en).toBe('Leg day');
    expect(await plans.getById(customPlanId(legDay.id))).toEqual(today);
    expect(await plans.getById(customPlanId(testUuid(11)))).toBeNull();
  });

  it('puts the generated workout and added things on the calendar, and can take the plan off', async () => {
    const { repositories, plans } = await setup(MONDAY);
    await repositories.trainingProfiles.save(PROFILE);
    await repositories.plannedEntries.save({
      id: testUuid(12),
      day: '2026-12-07',
      kind: 'activity',
      name: null,
      addedAt: MONDAY,
      activity: 'walk',
      durationMin: 30,
      doneAt: null,
    });
    const [monday] = await plans.getAgenda(['2026-12-07']);
    expect(monday?.plan?.id).toBe(autoPlanId('2026-12-07'));
    expect(monday?.entries.map(({ entry }) => entry.kind)).toEqual(['activity']);
    await repositories.checkIns.save({
      id: testUuid(13),
      day: '2026-12-07',
      mood: null,
      movedWorkout: false,
      place: null,
      isPlanOff: true,
    });
    const [after] = await plans.getAgenda(['2026-12-07']);
    expect(after?.plan).toBeNull();
    expect(await plans.getToday(MONDAY)).toBeNull();
  });
});
