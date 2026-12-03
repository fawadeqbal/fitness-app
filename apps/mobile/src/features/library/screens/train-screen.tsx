import { EQUIPMENT, EXERCISE_LEVELS, filterExercises, type Locale } from '@fitness/core';
import {
  Button,
  ChipGroup,
  EmptyState,
  ErrorState,
  ListRow,
  Screen,
  Skeleton,
  Stack,
  Text,
  TextField,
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
    <Screen>
      <Text variant="headline" accessibilityRole="header">
        {t('library.title')}
      </Text>
      <MuscleExplorer selected={filter.muscle} onSelect={filter.setMuscle} />
      <TextField
        label={t('library.search')}
        value={filter.query}
        onChangeText={filter.setQuery}
        autoCapitalize="none"
        returnKeyType="search"
      />
      <Stack gap="xs">
        <Text variant="label">{t('library.equipment')}</Text>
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
      <Stack gap="xs">
        <Text variant="label">{t('library.level')}</Text>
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
          <Text variant="label" tone="secondary" accessibilityLiveRegion="polite">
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
              <ListRow
                key={exercise.id}
                icon="train"
                iconTone="move"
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
