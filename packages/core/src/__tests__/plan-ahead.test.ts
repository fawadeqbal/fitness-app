import type { DailyCheckIn } from '../checkin/check-in';
import { planAhead, PLAN_AHEAD_DAYS } from '../checkin/plan-ahead';
import type { LibraryExercise } from '../library/exercises';
import {
  autoPlanId,
  dateOfAutoPlan,
  planForDate,
  spotOfAutoPlan,
  usualSpot,
} from '../onboarding/plan-generator';
import type { TrainingProfile } from '../onboarding/profile';
import type { Equipment, MuscleId } from '../workout/types';
import { libraryExercise } from './fixtures';

const move = (id: string, primary: MuscleId[], equipment: Equipment): LibraryExercise =>
  libraryExercise(id, {
    primaryMuscles: primary,
    equipment,
    level: 'beginner',
    kit: equipment === 'gym' ? ['machine'] : [],
    places: equipment === 'gym' ? ['gym'] : ['home', 'gym'],
  });

const CATALOGUE = [
  move('leg-press', ['quads'], 'gym'),
  move('bodyweight-squat', ['quads'], 'none'),
  move('chest-press', ['chest'], 'gym'),
  move('push-up', ['chest'], 'none'),
  move('lat-pulldown', ['lats'], 'gym'),
  move('glute-bridge', ['glutes'], 'none'),
];
const options = { isTimed: () => false };

// 2026-11-30 is a Monday; trains Mon, Wed, Fri.
const profile: TrainingProfile = {
  id: 'user-1',
  displayName: null,
  goal: 'getFit',
  birthYear: 2000,
  heightCm: 170,
  sex: null,
  experience: 'new',
  place: 'both',
  equipment: [],
  gymKit: null,
  trainingDays: [0, 2, 4],
  sessionMinutes: 30,
  focusMuscles: [],
  avoidMuscles: [],
  diet: 'none',
  isFasting: false,
  coachStyle: 'calm',
  planStartedOn: '2026-11-30',
  onboardedAt: 0,
};

const checkIn = (day: string, overrides: Partial<DailyCheckIn> = {}): DailyCheckIn => ({
  id: day,
  day,
  mood: null,
  movedWorkout: false,
  place: null,
  isPlanOff: false,
  ...overrides,
});

const ahead = (checkIns: DailyCheckIn[] = [], from = '2026-11-30') =>
  planAhead({ profile, catalogue: CATALOGUE, checkIns, from, days: PLAN_AHEAD_DAYS, options });

describe('planning ahead', () => {
  it('lists today and the next six days, with rest days empty', () => {
    const days = ahead();
    expect(days.map((d) => d.day)).toEqual([
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
      '2026-12-06',
    ]);
    expect(days.map((d) => d.plan !== null)).toEqual([
      true,
      false,
      true,
      false,
      true,
      false,
      false,
    ]);
    expect(days[0]?.plan?.id).toBe('auto-2026-11-30');
  });

  it('uses the usual place until the person picks one ("both" means the gym)', () => {
    expect(usualSpot(profile)).toBe('gym');
    expect(usualSpot({ place: 'home' })).toBe('home');
    const [today] = ahead();
    expect(today?.spot).toBe('gym');
    expect(today?.isSpotChosen).toBe(false);
    expect(today?.plan?.items.map((i) => i.exercise.id)).toContain('leg-press');
  });

  it('builds a home workout for a day planned at home, and its id rebuilds it', () => {
    const [today] = ahead([checkIn('2026-11-30', { place: 'home' })]);
    const ids = today?.plan?.items.map((i) => i.exercise.id) ?? [];
    expect(today?.spot).toBe('home');
    expect(today?.isSpotChosen).toBe(true);
    expect(ids).not.toContain('leg-press');
    expect(ids).toContain('bodyweight-squat');
    const id = today?.plan?.id ?? '';
    expect(id).toBe('auto-2026-11-30@home');
    expect(dateOfAutoPlan(id)).toBe('2026-11-30');
    expect(spotOfAutoPlan(id)).toBe('home');
    expect(planForDate(profile, CATALOGUE, '2026-11-30', options, 'home')).toEqual(today?.plan);
  });

  it("carries a moved workout to the next day, at that day's place", () => {
    const days = ahead([
      checkIn('2026-11-30', { movedWorkout: true }),
      checkIn('2026-12-01', { place: 'home' }),
    ]);
    expect(days[0]?.isMoved).toBe(true);
    expect(days[0]?.plan).toBeNull();
    expect(days[1]?.plan?.id).toBe('auto-2026-11-30@home');
  });

  it('reads plain and unknown ids safely', () => {
    expect(autoPlanId('2026-12-02')).toBe('auto-2026-12-02');
    expect(spotOfAutoPlan('auto-2026-12-02')).toBeNull();
    expect(spotOfAutoPlan('auto-2026-12-02@moon')).toBeNull();
    expect(spotOfAutoPlan('starter')).toBeNull();
    expect(dateOfAutoPlan('starter')).toBeNull();
    expect(
      planAhead({
        profile,
        catalogue: CATALOGUE,
        checkIns: [],
        from: '2026-11-30',
        days: -1,
        options,
      }),
    ).toEqual([]);
  });
});
