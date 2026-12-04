import type { MuscleId } from './muscles';
import { CARDIO, CORE, HIIT, PLYOMETRIC } from './library/core-cardio';
import { BALANCE, MOBILITY, PILATES, STRETCHING, YOGA } from './library/mobility';
import { STRENGTH_LOWER } from './library/strength-lower';
import { STRENGTH_UPPER } from './library/strength-upper';
import { LEVELS, type Exercise, type ExerciseType, type Kit, type Level, type Pattern, type Place } from './library/taxonomy';

export type { Equipment, Exercise, Level } from './library/taxonomy';

/** The whole library: every type of exercise, organised by type, movement, kit, place and level. */
export const EXERCISES: Exercise[] = [...STRENGTH_LOWER, ...STRENGTH_UPPER, ...CORE, ...CARDIO, ...HIIT, ...PLYOMETRIC, ...MOBILITY, ...STRETCHING, ...YOGA, ...PILATES, ...BALANCE];

export interface LibraryFilter {
  q: string;
  type: ExerciseType | null;
  pattern: Pattern | null;
  muscle: MuscleId | null;
  kit: Kit | 'none' | null;
  place: Place | null;
  level: Level | null;
}

export const NO_FILTER: LibraryFilter = { q: '', type: null, pattern: null, muscle: null, kit: null, place: null, level: null };

export const filterLibrary = (all: Exercise[], f: LibraryFilter): Exercise[] => {
  const needle = f.q.trim().toLowerCase();
  return all.filter(
    (e) =>
      e.published &&
      (!needle || e.name.toLowerCase().includes(needle)) &&
      (!f.type || e.type === f.type) &&
      (!f.pattern || e.pattern === f.pattern) &&
      (!f.muscle || e.primary.includes(f.muscle) || e.secondary.includes(f.muscle)) &&
      (!f.kit || (f.kit === 'none' ? e.kit.every((k) => k === 'mat') : e.kit.includes(f.kit))) &&
      (!f.place || e.places.includes(f.place)) &&
      (!f.level || e.level === f.level),
  );
};

/** Other versions of the same move, easiest first. */
export const variationsOf = (e: Exercise): Exercise[] =>
  e.family ? EXERCISES.filter((x) => x.family === e.family && x.id !== e.id && x.published).sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level)) : [];

export const exercisesFor = (m: MuscleId) => EXERCISES.filter((e) => e.published && (e.primary.includes(m) || e.secondary.includes(m))).sort((a, b) => Number(b.primary.includes(m)) - Number(a.primary.includes(m)));

export const exerciseById = (id: string): Exercise => {
  const found = EXERCISES.find((e) => e.id === id);
  if (!found) throw new Error(`Unknown exercise ${id}`);
  return found;
};

/** Today's planned workout: week 2, day 3 of Beginner Full Body. */
export const TODAY_WORKOUT = {
  name: 'Full body B',
  program: 'Beginner Full Body',
  minutes: 28,
  items: [
    { exerciseId: 'goblet-squat', sets: 3, reps: 10, weightKg: 12 },
    { exerciseId: 'push-up', sets: 3, reps: 8, weightKg: 0 },
    { exerciseId: 'db-row', sets: 3, reps: 10, weightKg: 10 },
    { exerciseId: 'glute-bridge', sets: 2, reps: 12, weightKg: 0 },
    { exerciseId: 'plank', sets: 2, reps: 30, weightKg: 0 },
  ],
};

export const PROGRAMS = [
  { id: 'beginner-full-body', name: 'Beginner Full Body', weeks: 4, perWeek: 3, minutes: 30, level: 'Beginner', isPro: false, tone: 'move' as const, icon: 'fitness_center', members: 4820 },
  { id: 'home-fat-burn', name: 'Home Fat Burn', weeks: 6, perWeek: 4, minutes: 20, level: 'Beginner', isPro: false, tone: 'eat' as const, icon: 'local_fire_department', members: 3115 },
  { id: '5k-runner', name: '5K Runner', weeks: 8, perWeek: 3, minutes: 35, level: 'Beginner', isPro: true, tone: 'drink' as const, icon: 'directions_run', members: 1902 },
  { id: 'ppl', name: 'Push / Pull / Legs', weeks: 8, perWeek: 6, minutes: 55, level: 'Intermediate', isPro: true, tone: 'brand' as const, icon: 'exercise', members: 1288 },
  { id: 'ramadan-strong', name: 'Ramadan Strong', weeks: 4, perWeek: 3, minutes: 25, level: 'Beginner', isPro: true, tone: 'xp' as const, icon: 'dark_mode', members: 640 },
];
