import { parseExerciseRow } from '@fitness/api';
import { toLibraryExercise, type LibraryExercise } from '@fitness/core';

import type { KeyValueStore } from '@/lib/key-value-store';

import { EXERCISE_CATALOGUE } from './exercise-catalogue';

/** The exercise library, from the admin-published `exercises` table. */
export interface ExerciseRepository {
  list(): Promise<readonly LibraryExercise[]>;
  getById(exerciseId: string): Promise<LibraryExercise | null>;
}

/** Reads the published rows (RLS hides drafts). Unknown shapes are parsed, never trusted. */
export type ExerciseRowSource = () => Promise<readonly unknown[]>;

const CACHE_KEY = 'exercise-library-rows';

/** Rows that fail to parse (an older app meeting a newer column value) are skipped, not fatal. */
function toLibrary(rows: readonly unknown[]): LibraryExercise[] {
  return rows.flatMap((row) => {
    try {
      return [toLibraryExercise(parseExerciseRow(row))];
    } catch {
      return [];
    }
  });
}

function readCache(store: KeyValueStore): LibraryExercise[] | null {
  const saved = store.getString(CACHE_KEY);
  if (!saved) return null;
  try {
    const rows: unknown = JSON.parse(saved);
    return Array.isArray(rows) ? toLibrary(rows) : null;
  } catch {
    return null;
  }
}

interface CachedExerciseRepositoryOptions {
  /** Without a backend (prototype mode) the bundled library is the whole library. */
  source: ExerciseRowSource | null;
  store: KeyValueStore;
  bundled?: readonly LibraryExercise[];
}

/**
 * Network first, then the last copy saved on the phone, then the bundled library, so the
 * library always opens, offline too. TanStack Query decides how often `list` runs.
 */
export function createCachedExerciseRepository({
  source,
  store,
  bundled = EXERCISE_CATALOGUE,
}: CachedExerciseRepositoryOptions): ExerciseRepository {
  const fallback = () => readCache(store) ?? bundled;
  const list = async (): Promise<readonly LibraryExercise[]> => {
    if (!source) return bundled;
    try {
      const rows = await source();
      const library = toLibrary(rows);
      if (library.length === 0) return fallback();
      store.set(CACHE_KEY, JSON.stringify(rows));
      return library;
    } catch {
      return fallback();
    }
  };
  return {
    list,
    getById: async (exerciseId) => (await list()).find((e) => e.id === exerciseId) ?? null,
  };
}

/** Prototype mode and tests: a fixed list. */
export function createBundledExerciseRepository(
  exercises: readonly LibraryExercise[] = EXERCISE_CATALOGUE,
): ExerciseRepository {
  return {
    list: async () => exercises,
    getById: async (exerciseId) => exercises.find((exercise) => exercise.id === exerciseId) ?? null,
  };
}
