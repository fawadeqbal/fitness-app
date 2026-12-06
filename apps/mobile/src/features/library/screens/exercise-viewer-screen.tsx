import { motionFor, type MuscleId } from '@fitness/core';
import { EmptyState, ErrorState, Screen, Skeleton } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { BodyViewerScreen } from '@/features/body3d';

import { useExercises } from '../hooks/use-exercises';
import { useLibraryLabels } from '../hooks/use-library-labels';

/** One exercise in the full-screen 3D view, opened from the exercise page's stage. */
export function ExerciseViewerScreen({ exerciseId }: { exerciseId: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale } = useLibraryLabels();
  const { data: library, isPending, isError, refetch } = useExercises();
  const names = (muscles: readonly MuscleId[]) =>
    muscles.map((muscle) => t(`library.muscles.${muscle}`)).join(', ');

  if (isPending) {
    return (
      <Screen>
        <Skeleton accessibilityLabel={t('common.loading')} lines={6} />
      </Screen>
    );
  }
  if (isError) {
    return (
      <Screen>
        <ErrorState
          message={t('library.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => void refetch()}
        />
      </Screen>
    );
  }
  const exercise = library.find((item) => item.id === exerciseId);
  if (!exercise) {
    return (
      <Screen>
        <EmptyState
          icon="search"
          title={t('library.detail.notFound')}
          body=""
          action={{ label: t('library.detail.back'), onPress: () => router.back() }}
        />
      </Screen>
    );
  }
  return (
    <BodyViewerScreen
      scene={{
        kind: 'exercise',
        motionId: motionFor(exercise),
        primary: exercise.primaryMuscles,
        secondary: exercise.secondaryMuscles,
      }}
      title={exercise.name[locale]}
      musclesLabel={t('library.detail.bodyA11y', {
        primary: names(exercise.primaryMuscles),
        secondary: names(exercise.secondaryMuscles) || t('library.noMuscle'),
      })}
      onClose={router.back}
    />
  );
}
