import {
  EXERCISE_LEVELS,
  filterExercises,
  groupByCategory,
  groupByPattern,
  type ExerciseFilter,
  type LibraryExercise,
} from '@fitness/core';
import { ChipGroup, EmptyState, FilterChip, Stack, Text, Button } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useLibraryLabels } from '../hooks/use-library-labels';
import { useLibraryFilterStore } from '../store/library-filter-store';
import { LibraryExerciseRow } from './library-exercise-row';

/** Removable chips for what is filtered, so it is always clear why the list looks this way. */
function ActiveFilters({ filter }: { filter: ExerciseFilter }) {
  const { t } = useTranslation();
  const { patch, clear } = useLibraryFilterStore();
  const chips = [
    filter.category && {
      label: t(`library.terms.category.${filter.category}`),
      clear: { category: undefined },
    },
    filter.pattern && {
      label: t(`library.terms.pattern.${filter.pattern}`),
      clear: { pattern: undefined },
    },
    filter.muscle && { label: t(`library.muscles.${filter.muscle}`), clear: { muscle: undefined } },
    filter.kit && {
      label: filter.kit === 'none' ? t('library.noKit') : t(`library.terms.kit.${filter.kit}`),
      clear: { kit: undefined },
    },
  ].filter((chip) => chip !== undefined);
  return (
    <Stack direction="row" gap="sm" wrap align="center">
      {chips.map((chip) => (
        <FilterChip
          key={chip.label}
          label={chip.label}
          removeLabel={t('library.removeFilter', { name: chip.label })}
          onRemove={() => patch(chip.clear)}
        />
      ))}
      <Button label={t('library.clearAll')} variant="ghost" size="sm" onPress={clear} />
    </Stack>
  );
}

/** Matching moves, grouped by type (or by movement once a type is picked), with level chips. */
export function LibraryResults({ exercises }: { exercises: readonly LibraryExercise[] }) {
  const { t } = useTranslation();
  const { locale } = useLibraryLabels();
  const { filter, patch, clear } = useLibraryFilterStore();
  const list = filterExercises(exercises, filter, locale);
  const groups = filter.category
    ? groupByPattern(list).map((g) => ({ ...g, title: t(`library.terms.pattern.${g.key}`) }))
    : groupByCategory(list).map((g) => ({ ...g, title: t(`library.terms.category.${g.key}`) }));
  return (
    <Stack gap="md">
      <ActiveFilters filter={filter} />
      <ChipGroup
        label={t('library.level')}
        options={EXERCISE_LEVELS.map((value) => ({ value, label: t(`library.levels.${value}`) }))}
        value={filter.level}
        onChange={(level) => patch({ level })}
        isClearable
        isScrollable
      />
      <Text variant="label" tone="tertiary" accessibilityLiveRegion="polite">
        {t('library.moves', { count: list.length })}
      </Text>
      {list.length === 0 ? (
        <EmptyState
          icon="searchOff"
          illustration="search"
          title={t('library.noMatchTitle')}
          body={t('library.noMatchBody')}
          action={{ label: t('library.clearFilters'), onPress: clear }}
        />
      ) : (
        groups.map((group) => (
          <Stack key={group.key} gap="sm">
            <Stack direction="row" justify="between" align="center">
              <Text variant="calloutStrong" accessibilityRole="header">
                {group.title}
              </Text>
              <Text variant="label" tone="tertiary">
                {group.exercises.length}
              </Text>
            </Stack>
            {group.exercises.map((exercise) => (
              <LibraryExerciseRow key={exercise.id} exercise={exercise} highlight={filter.muscle} />
            ))}
          </Stack>
        ))
      )}
    </Stack>
  );
}
