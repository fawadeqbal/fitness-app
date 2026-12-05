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
 */
export function CommonGymList({ exercises }: { exercises: readonly LibraryExercise[] }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale } = useLibraryLabels();
  const gymKit = useGymKit();
  const { filter, setShowingAll } = useLibraryFilterStore();
  const here = filterExercises(exercises, { place: filter.place }, locale);
  const { groups, hiddenCount } = splitCommonLibrary(here, gymKit);
  const note =
    gymKit === null
      ? t('gymLibrary.allKitNote')
      : hiddenCount > 0
        ? t('gymLibrary.hiddenNote', { count: hiddenCount })
        : t('gymLibrary.kitNote');
  return (
    <Stack gap="md">
      <Stack gap="xs">
        <Text variant="title" accessibilityRole="header">
          {t('gymLibrary.title')}
        </Text>
        <Text variant="callout" tone="tertiary">
          {t('gymLibrary.intro')}
        </Text>
        <Text variant="label" tone="secondary" accessibilityLiveRegion="polite">
          {note}
        </Text>
        <Button
          label={gymKit === null ? t('gymLibrary.pickKit') : t('gymLibrary.editKit')}
          variant="ghost"
          size="sm"
          leadingIcon="gym"
          onPress={() => router.push('/gym-kit')}
        />
      </Stack>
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
            <Stack direction="row" justify="between" align="center">
              <Text variant="calloutStrong" accessibilityRole="header">
                {t(`gymLibrary.areas.${group.area}`)}
              </Text>
              <Text variant="label" tone="tertiary">
                {group.rows.length}
              </Text>
            </Stack>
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
