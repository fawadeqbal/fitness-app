import { EXERCISE_PLACES, type ExercisePlace, type LibraryExercise } from '@fitness/core';
import { Button, ChipGroup, SearchField, Segmented, Stack } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { isBrowsing, useLibraryFilterStore, type BrowseBy } from '../store/library-filter-store';
import { BrowseGrid } from './browse-grid';
import { CommonGymList } from './common-gym-list';
import { LibraryResults } from './library-results';

const BROWSE_BY: readonly BrowseBy[] = ['category', 'muscle', 'pattern', 'kit'];
type PlaceOption = ExercisePlace | 'any';

/**
 * The library: common gym moves first; under "More exercises", browse everything by type,
 * muscle, movement or kit. Narrow by place and level; search covers the whole library.
 */
export function LibraryPanel({ exercises }: { exercises: readonly LibraryExercise[] }) {
  const { t } = useTranslation();
  const { filter, browseBy, setBrowseBy, patch, isShowingAll, setShowingAll } =
    useLibraryFilterStore();
  return (
    <Stack gap="md">
      <SearchField
        label={t('library.search')}
        placeholder={t('library.searchMoves', { count: exercises.length })}
        value={filter.query ?? ''}
        onChangeText={(query) => patch({ query })}
      />
      <Segmented<PlaceOption>
        label={t('library.place')}
        options={[
          { value: 'any', label: t('library.anywhere') },
          ...EXERCISE_PLACES.map((place) => ({
            value: place,
            label: t(`library.terms.place.${place}`),
          })),
        ]}
        value={filter.place ?? 'any'}
        onChange={(place) => patch({ place: place === 'any' ? undefined : place })}
      />
      {!isBrowsing(filter) ? (
        <LibraryResults exercises={exercises} />
      ) : isShowingAll ? (
        <>
          <Button
            label={t('gymLibrary.backToCommon')}
            variant="ghost"
            size="sm"
            leadingIcon="back"
            onPress={() => setShowingAll(false)}
          />
          <ChipGroup
            label={t('library.browseBy')}
            options={BROWSE_BY.map((value) => ({ value, label: t(`library.browse.${value}`) }))}
            value={browseBy}
            onChange={(value) => value && setBrowseBy(value)}
            isScrollable
          />
          <BrowseGrid
            by={browseBy}
            exercises={exercises}
            base={filter}
            onPick={(facet) => patch(facet)}
          />
        </>
      ) : (
        <CommonGymList exercises={exercises} />
      )}
    </Stack>
  );
}
