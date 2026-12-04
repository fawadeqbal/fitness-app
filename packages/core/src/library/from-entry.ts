import type { ExerciseEntry } from '../catalog/types';
import { withEnglishFallback, type LibraryExercise } from './exercises';
import { equipmentClassOf } from './taxonomy';

/**
 * What the app shows for an admin-edited entry: untranslated text falls back to English, the
 * coarse equipment class is derived from the kit, and drafts never reach here (RLS hides them).
 */
export const toLibraryExercise = (entry: ExerciseEntry): LibraryExercise => ({
  id: entry.id,
  name: withEnglishFallback(entry.name),
  tip: withEnglishFallback(entry.tip),
  primaryMuscles: entry.primaryMuscles,
  secondaryMuscles: entry.secondaryMuscles,
  equipment: equipmentClassOf(entry.kit),
  level: entry.level,
  category: entry.category,
  pattern: entry.pattern,
  kit: entry.kit,
  places: entry.places,
  setKind: entry.setKind,
  steps: entry.steps.en.map((en, index) =>
    withEnglishFallback({ en, ur: entry.steps.ur[index] ?? '' }),
  ),
  mistakes: entry.mistakes.map((mistake) => ({
    title: withEnglishFallback(mistake.title),
    fix: withEnglishFallback(mistake.fix),
  })),
  family: entry.family,
  motionId: entry.motionId,
});
