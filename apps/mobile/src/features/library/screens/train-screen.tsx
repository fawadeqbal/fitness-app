import { BODY_AREAS, freshestArea, type BodyArea, type LibraryExercise } from '@fitness/core';
import {
  ChipGroup,
  ErrorState,
  IconButton,
  Screen,
  ScreenHeader,
  SearchField,
  Section,
  Skeleton,
  Stack,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { QuickStartRail } from '@/features/plan';

import { AreaSheet } from '../components/area-sheet';
import { CommonGymList } from '../components/common-gym-list';
import { LibraryPanel } from '../components/library-panel';
import { MuscleMapCard } from '../components/muscle-map-card';
import { TrainWeekTiles } from '../components/train-week-tiles';
import { useExercises } from '../hooks/use-exercises';
import { useWeekHeat } from '../hooks/use-week-heat';
import { isBrowsing, useLibraryFilterStore } from '../store/library-filter-store';

/**
 * Train tab, Apple Fitness style: search, quick workouts to play, this week against the plan,
 * the muscle map, and the common moves as an inset list.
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
          {...(exercises.data
            ? { subtitle: t('layout.train.moves', { count: exercises.data.length }) }
            : {})}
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
        placeholder={t('library.searchMoves', { count: exercises.data?.length ?? 0 })}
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
          <MuscleMapHome exercises={exercises.data} />
        ) : (
          <LibraryPanel exercises={exercises.data} />
        )
      ) : null}
    </Screen>
  );
}

/** Quick workouts, the map, the area chips (its screen-reader path) and the common list, with the area sheet. */
function MuscleMapHome({ exercises }: { exercises: readonly LibraryExercise[] }) {
  const { t } = useTranslation();
  const heat = useWeekHeat();
  const router = useRouter();
  const [area, setArea] = useState<BodyArea | undefined>(undefined);
  return (
    <Stack gap="md">
      <QuickStartRail
        title={t('play.quick.title')}
        hint={t('play.quick.hint')}
        suggested={freshestArea(heat)}
      />
      <TrainWeekTiles onOpen={() => router.push('/(tabs)/progress')} />
      <Section title={t('layout.train.byMuscle')} subtitle={t('layout.train.byMuscleSub')}>
        <MuscleMapCard heat={heat} onSelect={setArea} />
        <ChipGroup
          label={t('muscleMap.library.areas')}
          options={BODY_AREAS.map((value) => ({ value, label: t(`gymLibrary.areas.${value}`) }))}
          value={area}
          onChange={(value) => setArea(value ?? undefined)}
          isScrollable
        />
      </Section>
      <CommonGymList exercises={exercises} />
      <AreaSheet area={area} exercises={exercises} onClose={() => setArea(undefined)} />
    </Stack>
  );
}
