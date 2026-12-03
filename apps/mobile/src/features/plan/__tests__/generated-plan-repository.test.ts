import { autoPlanId, STARTER_PLAN_ID, type TrainingProfile } from '@fitness/core';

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
    });
    await repositories.checkIns.save({
      id: testUuid(2),
      day: '2026-12-08',
      mood: 0,
      movedWorkout: false,
    });
    const tuesday = await plans.getToday(TUESDAY);
    expect(tuesday?.id).toBe(autoPlanId('2026-12-07'));
    expect(tuesday?.items.length).toBeLessThanOrEqual(3);
    expect(tuesday?.items.length).toBeLessThan(full?.items.length ?? 0);
  });
});
