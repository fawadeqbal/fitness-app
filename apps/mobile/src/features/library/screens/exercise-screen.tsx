import { variationsOf, type MuscleId } from '@fitness/core';
import { Button, EmptyState, ErrorState, Screen, Skeleton, Stack, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ExerciseFacts } from '../components/exercise-facts';
import { ExerciseHistory } from '../components/exercise-history';
import { ExerciseHowTo } from '../components/exercise-how-to';
import { ExerciseStage } from '../components/exercise-stage';
import { ExerciseWorks } from '../components/exercise-works';
import { KitSwapCard } from '../components/kit-swap-card';
import { useExercises } from '../hooks/use-exercises';
import { useLibraryLabels } from '../hooks/use-library-labels';

/**
 * One exercise: the 3D body doing it, swaps when the gym lacks the kit, what it works, what it
 * needs, how to do it, and other versions.
 */
export function ExerciseScreen({ exerciseId }: { exerciseId: string }) {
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
  const primaryNames = names(exercise.primaryMuscles);
  const secondaryNames = names(exercise.secondaryMuscles);
  return (
    <Screen title={exercise.name[locale]} onBack={router.back} backLabel={t('common.back')}>
      <ExerciseStage
        exercise={exercise}
        primaryNames={primaryNames}
        secondaryNames={secondaryNames}
      />
      <Stack direction="row" gap="sm">
        <Stack grow>
          <Button
            label={t('logAnytime.guideLog')}
            variant="brandTonal"
            leadingIcon="check"
            onPress={() =>
              router.push({ pathname: '/log/[exerciseId]', params: { exerciseId: exercise.id } })
            }
            testID="guide-log"
          />
        </Stack>
        <Stack grow>
          <Button
            label={t('logAnytime.guideAdd')}
            variant="secondary"
            leadingIcon="calendar"
            onPress={() =>
              router.push({
                pathname: '/plan/add/[exerciseId]',
                params: { exerciseId: exercise.id },
              })
            }
            testID="guide-add"
          />
        </Stack>
      </Stack>
      <ExerciseHistory exerciseId={exercise.id} />
      <KitSwapCard exercise={exercise} library={library} />
      <ExerciseWorks
        exercise={exercise}
        primaryNames={primaryNames}
        secondaryNames={secondaryNames}
      />
      <ExerciseFacts exercise={exercise} />
      <ExerciseHowTo exercise={exercise} variations={variationsOf(exercise, library)} />
      <Text variant="caption" tone="tertiary">
        {t('library.detail.credit')}
      </Text>
    </Screen>
  );
}
