import { motionFor, type LibraryExercise, type MuscleId } from '@fitness/core';
import { ExerciseRow } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { pictureFor } from '@/lib/exercise-picture';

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
 * One move in a list: its 3D picture, name and two tags (the kind of exercise and the main
 * muscle), plus "Popular" for the moves almost everyone does. Kit and level are on its page.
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
  const picture = pictureFor(exercise);
  const badge = [
    isTop ? t('gymLibrary.topBadge') : null,
    !picture && motionFor(exercise) ? t('library.badge3d') : null,
  ]
    .filter((tag) => tag !== null)
    .join(t('gymLibrary.badgeJoin'));
  const [mainMuscle] = exercise.primaryMuscles;
  const tags = [
    t(`library.terms.category.${exercise.category}`),
    ...(mainMuscle ? [t(`library.muscles.${mainMuscle}`)] : []),
  ];
  return (
    <ExerciseRow
      title={exercise.name[locale]}
      subtitle={rowMeta(exercise, isHelper)}
      primary={exercise.primaryMuscles}
      secondary={exercise.secondaryMuscles}
      {...(badge === '' ? {} : { badge })}
      {...(picture ? { picture, tags } : {})}
      onPress={() => {
        onOpen?.();
        router.push({ pathname: '/exercise/[exerciseId]', params: { exerciseId: exercise.id } });
      }}
    />
  );
}
