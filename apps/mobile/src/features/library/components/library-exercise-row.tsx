import { motionFor, type LibraryExercise, type MuscleId } from '@fitness/core';
import { ExerciseRow } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useLibraryLabels } from '../hooks/use-library-labels';

interface LibraryExerciseRowProps {
  exercise: LibraryExercise;
  /** The muscle being browsed: rows where it only helps say so. */
  highlight?: MuscleId | undefined;
}

/** One move in a list: body thumbnail, name, a 3D badge when the body can play it, kit and level. */
export function LibraryExerciseRow({ exercise, highlight }: LibraryExerciseRowProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale, rowMeta } = useLibraryLabels();
  const isHelper = highlight !== undefined && !exercise.primaryMuscles.includes(highlight);
  return (
    <ExerciseRow
      title={exercise.name[locale]}
      subtitle={rowMeta(exercise, isHelper)}
      primary={exercise.primaryMuscles}
      secondary={exercise.secondaryMuscles}
      {...(motionFor(exercise) ? { badge: t('library.badge3d') } : {})}
      onPress={() =>
        router.push({ pathname: '/exercise/[exerciseId]', params: { exerciseId: exercise.id } })
      }
    />
  );
}
