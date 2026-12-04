import { EXERCISE_PLACES, type ExercisePlace, type LibraryExercise } from '@fitness/core';
import { ChipGroup, SearchField, Segmented, Stack } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { isBrowsing, useLibraryFilterStore, type BrowseBy } from '../store/library-filter-store';
import { BrowseGrid } from './browse-grid';
import { LibraryResults } from './library-results';

const BROWSE_BY: readonly BrowseBy[] = ['category', 'muscle', 'pattern', 'kit'];
type PlaceOption = ExercisePlace | 'any';

/** The library: browse by type, muscle, movement or kit; narrow by place and level; search. */
export function LibraryPanel({ exercises }: { exercises: readonly LibraryExercise[] }) {
  const { t } = useTranslation();
  const { filter, browseBy, setBrowseBy, patch } = useLibraryFilterStore();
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
      {isBrowsing(filter) ? (
        <>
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
        <LibraryResults exercises={exercises} />
      )}
    </Stack>
  );
}
