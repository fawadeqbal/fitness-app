import {
  BODY_AREAS,
  COMMON_EXERCISES,
  GYM_KIT_CHOICES,
  hasGymKitFor,
  splitCommonLibrary,
  toggleGymKit,
} from '../library/common';
import { KIT_ITEMS } from '../library/taxonomy';
import { libraryExercise } from './fixtures';

const bench = libraryExercise('barbell-bench', { kit: ['barbell', 'bench', 'rack'] });
const dbBench = libraryExercise('db-bench', { kit: ['dumbbell', 'bench'] });
const pushUp = libraryExercise('push-up', { kit: [] });
const pulldown = libraryExercise('lat-pulldown', { kit: ['machine'] });
const row = libraryExercise('seated-cable-row', { kit: ['cable'] });
const plank = libraryExercise('plank', { kit: ['mat'] });
const jumpRope = libraryExercise('jump-rope', { kit: ['jumpRope'] });
const cobra = libraryExercise('cobra', { kit: ['mat'] });
const library = [cobra, pushUp, dbBench, bench, row, pulldown, plank, jumpRope];

describe('the common gym list', () => {
  it('has about 40 moves, each once, with 10 or so marked most common', () => {
    const ids = COMMON_EXERCISES.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(40);
    const tops = COMMON_EXERCISES.filter((entry) => entry.isTop).length;
    expect(tops).toBeGreaterThanOrEqual(10);
    expect(tops).toBeLessThanOrEqual(11);
  });

  it('covers every body area', () => {
    for (const area of BODY_AREAS) {
      expect(COMMON_EXERCISES.some((entry) => entry.area === area)).toBe(true);
    }
  });

  it('only asks about real kit, once each', () => {
    expect(new Set(GYM_KIT_CHOICES).size).toBe(GYM_KIT_CHOICES.length);
    for (const item of GYM_KIT_CHOICES) expect(KIT_ITEMS).toContain(item);
  });
});

describe('hasGymKitFor', () => {
  it('shows everything until the person says what their gym has', () => {
    expect(hasGymKitFor(bench, null)).toBe(true);
  });

  it('needs every piece of asked-about kit', () => {
    expect(hasGymKitFor(bench, ['barbell', 'bench'])).toBe(false);
    expect(hasGymKitFor(bench, ['barbell', 'bench', 'rack'])).toBe(true);
  });

  it('never hides bodyweight moves or kit we did not ask about', () => {
    expect(hasGymKitFor(pushUp, [])).toBe(true);
    expect(hasGymKitFor(plank, [])).toBe(true);
    expect(hasGymKitFor(jumpRope, [])).toBe(true);
  });
});

describe('splitCommonLibrary', () => {
  it('groups by body area with the most common moves first', () => {
    const { groups, hiddenCount } = splitCommonLibrary(library, null);
    expect(hiddenCount).toBe(0);
    expect(groups.map((group) => group.area)).toEqual(['chest', 'back', 'core', 'cardio']);
    const chest = groups[0]?.rows ?? [];
    expect(chest.map((r) => [r.exercise.id, r.isTop])).toEqual([
      ['barbell-bench', true],
      ['db-bench', false],
      ['push-up', false],
    ]);
  });

  it('leaves out moves that are not common, and ids the library lacks', () => {
    const ids = splitCommonLibrary(library, null).groups.flatMap((g) =>
      g.rows.map((r) => r.exercise.id),
    );
    expect(ids).not.toContain('cobra');
    expect(ids).not.toContain('pec-deck');
  });

  it("hides moves the gym can't support and counts them", () => {
    const { groups, hiddenCount } = splitCommonLibrary(library, ['dumbbell', 'bench', 'cable']);
    const ids = groups.flatMap((g) => g.rows.map((r) => r.exercise.id));
    expect(ids).toEqual(['db-bench', 'push-up', 'seated-cable-row', 'plank', 'jump-rope']);
    expect(hiddenCount).toBe(2);
  });
});

describe('toggleGymKit', () => {
  it('adds and removes one item', () => {
    expect(toggleGymKit(['dumbbell'], 'cable')).toEqual(['dumbbell', 'cable']);
    expect(toggleGymKit(['dumbbell', 'cable'], 'dumbbell')).toEqual(['cable']);
  });
});
