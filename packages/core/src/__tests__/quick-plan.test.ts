import type { LibraryExercise } from '../library/exercises';
import type { KitItem } from '../library/taxonomy';
import type { TrainingProfile } from '../onboarding/profile';
import { focusOfQuickPlan, quickPlan, quickPlanId } from '../onboarding/quick-plan';
import type { Equipment, MuscleId } from '../workout/types';
import { libraryExercise } from './fixtures';

const KIT_FOR: Readonly<Record<Equipment, KitItem[]>> = {
  none: [],
  dumbbells: ['dumbbell'],
  gym: ['machine'],
  bands: ['band'],
};

const move = (id: string, primary: MuscleId[], equipment: Equipment): LibraryExercise =>
  libraryExercise(id, {
    primaryMuscles: primary,
    equipment,
    level: 'beginner',
    kit: KIT_FOR[equipment],
    places: equipment === 'gym' ? ['gym'] : ['home', 'gym'],
  });

const CATALOGUE: LibraryExercise[] = [
  move('bodyweight-squat', ['quads', 'glutes'], 'none'),
  move('leg-press', ['quads'], 'gym'),
  move('leg-curl', ['hamstrings'], 'gym'),
  move('glute-bridge', ['glutes'], 'none'),
  move('calf-raise', ['calves'], 'none'),
  move('push-up', ['chest'], 'none'),
  move('lat-pulldown', ['lats'], 'gym'),
  move('shoulder-press', ['shoulders'], 'dumbbells'),
  move('plank', ['abs'], 'none'),
];
const options = { isTimed: (id: string) => id === 'plank' };

const profile = (overrides: Partial<TrainingProfile> = {}): TrainingProfile => ({
  id: 'user-1',
  displayName: 'Ali',
  goal: 'buildMuscle',
  birthYear: 2002,
  heightCm: 175,
  sex: 'male',
  experience: 'new',
  place: 'gym',
  equipment: [],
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

const ids = (plan: ReturnType<typeof quickPlan>) => plan?.items.map((item) => item.exercise.id);

describe('quick plans', () => {
  it('round-trips the focus through the plan id', () => {
    expect(focusOfQuickPlan(quickPlanId('legs'))).toBe('legs');
    expect(focusOfQuickPlan('quick-elbows')).toBeNull();
    expect(focusOfQuickPlan('auto-2026-12-06')).toBeNull();
  });

  it('gives each muscle of the area a turn, gym moves first', () => {
    const plan = quickPlan(profile(), CATALOGUE, 'legs', '2026-12-06', options);
    expect(plan?.id).toBe('quick-legs');
    expect(ids(plan)).toEqual(['leg-press', 'leg-curl', 'bodyweight-squat', 'calf-raise']);
    expect(plan?.estimatedMinutes).toBeGreaterThan(0);
  });

  it('covers the big muscles for a full-body session', () => {
    const plan = quickPlan(profile(), CATALOGUE, 'full', '2026-12-06', options);
    expect(ids(plan)).toEqual(['leg-press', 'push-up', 'lat-pulldown', 'shoulder-press']);
  });

  it('only uses kit the person has at home', () => {
    const plan = quickPlan(profile({ place: 'home' }), CATALOGUE, 'legs', '2026-12-06', options);
    expect(ids(plan)).toEqual(['bodyweight-squat', 'glute-bridge', 'calf-raise']);
  });

  it('never loads an avoided muscle and is empty when nothing is safe', () => {
    const sore = profile({ avoidMuscles: ['chest'] });
    expect(quickPlan(sore, CATALOGUE, 'chest', '2026-12-06', options)).toBeNull();
    const plan = quickPlan(profile(), CATALOGUE, 'core', '2026-12-06', options);
    expect(plan?.items[0]?.kind).toBe('timed');
  });
});
