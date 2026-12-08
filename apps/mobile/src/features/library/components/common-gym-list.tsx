import { filterExercises, splitCommonLibrary, type LibraryExercise } from '@fitness/core';
import { Button, EmptyState, Stack, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useGymKit } from '../hooks/use-gym-kit';
import { useLibraryLabels } from '../hooks/use-library-labels';
import { useLibraryFilterStore } from '../store/library-filter-store';
import { LibraryExerciseRow } from './library-exercise-row';

/**
 * The library's front page: the ~40 moves most people do, by body area, most common first,
 * only those the person's gym has the kit for. Everything else is under "More exercises".
 * The gym's kit is set in Your day and You, not here, so the list stays clean.
 */
export function CommonGymList({ exercises }: { exercises: readonly LibraryExercise[] }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale } = useLibraryLabels();
  const gymKit = useGymKit();
  const { filter, setShowingAll } = useLibraryFilterStore();
  const here = filterExercises(exercises, { place: filter.place }, locale);
  const { groups } = splitCommonLibrary(here, gymKit);
  return (
    <Stack gap="md">
      <Text variant="title" accessibilityRole="header">
        {t('gymLibrary.title')}
      </Text>
      {groups.length === 0 ? (
        <EmptyState
          icon="gym"
          title={t('gymLibrary.noneTitle')}
          body={t('gymLibrary.noneBody')}
          action={{ label: t('gymLibrary.editKit'), onPress: () => router.push('/gym-kit') }}
        />
      ) : (
        groups.map((group) => (
          <Stack key={group.area} gap="sm">
            <Text variant="calloutStrong" tone="secondary" accessibilityRole="header">
              {t(`gymLibrary.areas.${group.area}`)}
            </Text>
            {group.rows.map(({ exercise, isTop }) => (
              <LibraryExerciseRow key={exercise.id} exercise={exercise} isTop={isTop} />
            ))}
          </Stack>
        ))
      )}
      <Button
        label={t('gymLibrary.more')}
        accessibilityHint={t('gymLibrary.moreHint', { count: exercises.length })}
        variant="secondary"
        leadingIcon="forward"
        onPress={() => setShowingAll(true)}
      />
    </Stack>
  );
}
