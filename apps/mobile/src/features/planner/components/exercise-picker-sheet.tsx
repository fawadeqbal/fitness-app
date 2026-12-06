import type { Locale } from '@fitness/i18n';
import { BottomSheet, ErrorState, ExerciseRow, SearchField, Skeleton, Text } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useExerciseSearch, useLibraryLabels } from '@/features/library';

interface ExercisePickerSheetProps {
  isOpen: boolean;
  /** Moves already in the workout: tagged, and a second tap does nothing. */
  addedIds: readonly string[];
  isFull: boolean;
  onPick: (exerciseId: string) => void;
  onClose: () => void;
}

/** Search the whole library and tap to add; stays open so several moves go in quickly. */
export function ExercisePickerSheet({
  isOpen,
  addedIds,
  isFull,
  onPick,
  onClose,
}: ExercisePickerSheetProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const [query, setQuery] = useState('');
  const search = useExerciseSearch(query);
  const { rowMeta } = useLibraryLabels();
  return (
    <BottomSheet
      isOpen={isOpen}
      title={t('planner.editor.pickTitle')}
      closeLabel={t('common.close')}
      onClose={onClose}
      toolbar={
        <SearchField
          label={t('planner.editor.pickSearch')}
          placeholder={t('planner.editor.pickSearch')}
          value={query}
          onChangeText={setQuery}
        />
      }
    >
      {isFull ? (
        <Text variant="label" tone="warning">
          {t('planner.editor.full', { count: addedIds.length })}
        </Text>
      ) : null}
      {search.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={4} /> : null}
      {search.isError ? (
        <ErrorState
          message={t('library.loadError')}
          retryLabel={t('common.retry')}
          onRetry={search.refetch}
        />
      ) : null}
      {!search.isPending && search.results.length === 0 ? (
        <Text variant="body" tone="tertiary">
          {t('logAnytime.noResults')}
        </Text>
      ) : null}
      {search.results.map((exercise) => {
        const isAdded = addedIds.includes(exercise.id);
        return (
          <ExerciseRow
            key={exercise.id}
            title={exercise.name[locale]}
            subtitle={isAdded ? t('planner.editor.pickAdded') : rowMeta(exercise)}
            primary={exercise.primaryMuscles}
            secondary={exercise.secondaryMuscles}
            accessibilityHint={t('planner.editor.pickHint')}
            onPress={() => onPick(exercise.id)}
          />
        );
      })}
    </BottomSheet>
  );
}
