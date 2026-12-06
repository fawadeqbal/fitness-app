import { ACTIVITY_TYPES, type ActivityType } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import {
  ChipGroup,
  ErrorState,
  ExerciseRow,
  Screen,
  SearchField,
  SectionHeader,
  Skeleton,
  Text,
  Toast,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useExerciseSearch, useLibraryLabels } from '@/features/library';
import { ACTIVITY_ICON, ActivitySheet } from '@/features/planner';
import { useRemoveEntry } from '@/features/plan';
import { useUndoable } from '@/hooks/use-undoable';
import { now } from '@/lib/clock';
import { localIsoDate } from '@/lib/day';

/** "Log an exercise": any move from the library, or any activity, done just now. */
export function LogPickerScreen() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activity, setActivity] = useState<ActivityType | null>(null);
  const search = useExerciseSearch(query);
  const { rowMeta } = useLibraryLabels();
  const removeEntry = useRemoveEntry();
  const { toast, run } = useUndoable();

  return (
    <Screen
      title={t('logAnytime.title')}
      onBack={router.back}
      backLabel={t('common.back')}
      {...(toast
        ? {
            toast: (
              <Toast
                message={toast.message}
                icon="checkCircle"
                action={{ label: t('common.undo'), onPress: toast.onUndo }}
              />
            ),
          }
        : {})}
    >
      <SearchField
        label={t('logAnytime.search')}
        placeholder={t('logAnytime.search')}
        value={query}
        onChangeText={setQuery}
      />
      <SectionHeader title={t('logAnytime.activities')} />
      <ChipGroup
        label={t('logAnytime.activities')}
        options={ACTIVITY_TYPES.map((value) => ({
          value,
          label: t(`planner.activities.${value}`),
          icon: ACTIVITY_ICON[value],
        }))}
        value={undefined}
        onChange={(value) => value && setActivity(value)}
        isScrollable
      />
      <SectionHeader title={t('logAnytime.moves')} />
      {search.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={5} /> : null}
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
      {search.results.map((exercise) => (
        <ExerciseRow
          key={exercise.id}
          title={exercise.name[locale]}
          subtitle={rowMeta(exercise)}
          primary={exercise.primaryMuscles}
          secondary={exercise.secondaryMuscles}
          onPress={() =>
            router.push({ pathname: '/log/[exerciseId]', params: { exerciseId: exercise.id } })
          }
        />
      ))}
      {activity ? (
        <ActivitySheet
          key={activity}
          mode="log"
          day={localIsoDate(now())}
          initialType={activity}
          onClose={() => setActivity(null)}
          onSaved={(saved) =>
            run(
              t('logAnytime.activityLogged', {
                name: saved.name ?? t(`planner.activities.${saved.activity}`),
              }),
              () => undefined,
              () => removeEntry.mutate(saved.id),
            )
          }
        />
      ) : null}
    </Screen>
  );
}
