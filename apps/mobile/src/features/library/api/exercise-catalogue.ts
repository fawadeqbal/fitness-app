import { parseExerciseRow } from '@fitness/api';
import { toLibraryExercise, type LibraryExercise } from '@fitness/core';

import rows from './exercise-catalogue.json';

/**
 * Bundled starter library, in the same row shape as the `exercises` table (the migration seed is
 * generated from this file by supabase/scripts/exercise-seed.mjs). It works offline and on first
 * launch; once the app has read the admin-published table it uses that copy instead.
 */
export const EXERCISE_CATALOGUE: readonly LibraryExercise[] = rows.map((row) =>
  toLibraryExercise(parseExerciseRow(row)),
);
