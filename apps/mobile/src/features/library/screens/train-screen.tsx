import { EQUIPMENT, EXERCISE_LEVELS, filterExercises, type Locale } from '@fitness/core';
import {
  Button,
  ChipGroup,
  EmptyState,
  ErrorState,
  ExerciseRow,
  Screen,
  ScreenHeader,
  SearchField,
  Skeleton,
  Stack,
  Text,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { MuscleExplorer } from '../components/muscle-explorer';
import { useExercises } from '../hooks/use-exercises';
import { useLibraryFilterStore } from '../store/library-filter-store';

/** Train tab: explore muscles on the body and browse the exercise library. */
export function TrainScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const locale: Locale = i18n.language === 'ur' ? 'ur' : 'en';
  const exercises = useExercises();
  const filter = useLibraryFilterStore();
  const results = filterExercises(exercises.data ?? [], filter, locale);

  return (
    <Screen header={<ScreenHeader title={t('library.title')} />}>
      <MuscleExplorer selected={filter.muscle} onSelect={filter.setMuscle} />
      <SearchField
        label={t('library.search')}
        placeholder={t('library.searchPlaceholder')}
        value={filter.query}
        onChangeText={filter.setQuery}
      />
      <Stack gap="sm">
        <Text variant="labelStrong" tone="secondary">
          {t('library.equipment')}
        </Text>
        <ChipGroup
          label={t('library.equipment')}
          options={EQUIPMENT.map((value) => ({
            value,
            label: t(`library.equipmentNames.${value}`),
          }))}
          value={filter.equipment}
          onChange={filter.setEquipment}
          isClearable
          isScrollable
        />
      </Stack>
      <Stack gap="sm">
        <Text variant="labelStrong" tone="secondary">
          {t('library.level')}
        </Text>
        <ChipGroup
          label={t('library.level')}
          options={EXERCISE_LEVELS.map((value) => ({ value, label: t(`library.levels.${value}`) }))}
          value={filter.level}
          onChange={filter.setLevel}
          isClearable
        />
      </Stack>
      {exercises.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={5} /> : null}
      {exercises.isError ? (
        <ErrorState
          message={t('library.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => void exercises.refetch()}
        />
      ) : null}
      {exercises.isSuccess ? (
        <Stack gap="sm">
          <Text variant="label" tone="tertiary" accessibilityLiveRegion="polite">
            {t('library.results', { count: results.length })}
          </Text>
          {results.length === 0 ? (
            <EmptyState
              icon="search"
              title={t('library.emptyTitle')}
              body={t('library.emptyBody')}
              action={{ label: t('library.clearFilters'), onPress: filter.clear }}
            />
          ) : (
            results.map((exercise) => (
              <ExerciseRow
                key={exercise.id}
                primary={exercise.primaryMuscles}
                secondary={exercise.secondaryMuscles}
                title={exercise.name[locale]}
                subtitle={t('library.detail.meta', {
                  equipment: t(`library.equipmentNames.${exercise.equipment}`),
                  level: t(`library.levels.${exercise.level}`),
                })}
                onPress={() =>
                  router.push({
                    pathname: '/exercise/[exerciseId]',
                    params: { exerciseId: exercise.id },
                  })
                }
              />
            ))
          )}
          {filter.muscle || filter.equipment || filter.level || filter.query ? (
            <Button label={t('library.clearFilters')} variant="ghost" onPress={filter.clear} />
          ) : null}
        </Stack>
      ) : null}
    </Screen>
  );
}
