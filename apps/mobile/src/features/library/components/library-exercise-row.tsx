import { motionFor, type LibraryExercise, type MuscleId } from '@fitness/core';
import { ExerciseRow } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useLibraryLabels } from '../hooks/use-library-labels';

interface LibraryExerciseRowProps {
  exercise: LibraryExercise;
  /** The muscle being browsed: rows where it only helps say so. */
  highlight?: MuscleId | undefined;
  /** One of the moves almost everyone does: tagged "Popular". */
  isTop?: boolean;
  /** Runs before the guide opens, e.g. to close the sheet the row sits in. */
  onOpen?: () => void;
}

/**
 * One move in a list: body thumbnail, name, tags ("Popular", "3D" when the body can play
 * it), kit and level.
 */
export function LibraryExerciseRow({
  exercise,
  highlight,
  isTop = false,
  onOpen,
}: LibraryExerciseRowProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale, rowMeta } = useLibraryLabels();
  const isHelper = highlight !== undefined && !exercise.primaryMuscles.includes(highlight);
  const badge = [
    isTop ? t('gymLibrary.topBadge') : null,
    motionFor(exercise) ? t('library.badge3d') : null,
  ]
    .filter((tag) => tag !== null)
    .join(t('gymLibrary.badgeJoin'));
  return (
    <ExerciseRow
      title={exercise.name[locale]}
      subtitle={rowMeta(exercise, isHelper)}
      primary={exercise.primaryMuscles}
      secondary={exercise.secondaryMuscles}
      {...(badge === '' ? {} : { badge })}
      onPress={() => {
        onOpen?.();
        router.push({ pathname: '/exercise/[exerciseId]', params: { exerciseId: exercise.id } });
      }}
    />
  );
}
