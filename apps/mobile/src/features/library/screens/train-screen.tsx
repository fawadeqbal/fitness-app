import { freshestArea, type LibraryExercise } from '@fitness/core';
import {
  ErrorState,
  IconButton,
  Screen,
  ScreenHeader,
  SearchField,
  Skeleton,
  Stack,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { QuickStartRail } from '@/features/plan';

import { CommonGymList } from '../components/common-gym-list';
import { LibraryPanel } from '../components/library-panel';
import { PopularRail } from '../components/popular-rail';
import { useExercises } from '../hooks/use-exercises';
import { useWeekHeat } from '../hooks/use-week-heat';
import { isBrowsing, useLibraryFilterStore } from '../store/library-filter-store';

/**
 * Train tab, image-led: search, quick workouts and the most popular moves as picture cards,
 * then the common moves with their pictures and tags. The body map lives on the Body tab; the
 * week's counts on Progress.
 */
export function TrainScreen() {
  const { t } = useTranslation();
  const exercises = useExercises();
  const router = useRouter();
  const { filter, patch, isShowingAll } = useLibraryFilterStore();
  return (
    <Screen
      header={
        <ScreenHeader
          title={t('library.title')}
          actions={
            <>
              <IconButton
                icon="calendar"
                accessibilityLabel={t('planner.open')}
                onPress={() => router.push('/plan')}
              />
              <IconButton
                icon="add"
                isPrimary
                accessibilityLabel={t('logAnytime.open')}
                onPress={() => router.push('/log')}
                testID="train-log"
              />
            </>
          }
        />
      }
    >
      <SearchField
        label={t('library.search')}
        placeholder={t('look.train.search')}
        value={filter.query ?? ''}
        onChangeText={(query) => patch({ query })}
      />
      {exercises.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={5} /> : null}
      {exercises.isError ? (
        <ErrorState
          message={t('library.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => void exercises.refetch()}
        />
      ) : null}
      {exercises.isSuccess ? (
        isBrowsing(filter) && !isShowingAll ? (
          <TrainHome exercises={exercises.data} />
        ) : (
          <LibraryPanel exercises={exercises.data} />
        )
      ) : null}
    </Screen>
  );
}

/** Quick workouts, the most popular moves and the common list. */
function TrainHome({ exercises }: { exercises: readonly LibraryExercise[] }) {
  const { t } = useTranslation();
  const heat = useWeekHeat();
  return (
    <Stack gap="xl">
      <QuickStartRail title={t('play.quick.title')} suggested={freshestArea(heat)} />
      <PopularRail exercises={exercises} title={t('look.train.popular')} />
      <CommonGymList exercises={exercises} />
    </Stack>
  );
}
