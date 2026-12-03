import { groupByMeal, type MealEntry } from '@fitness/core';
import { IconButton, ListRow, SectionHeader, Stack } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface MealListProps {
  entries: readonly MealEntry[];
  onRemove: (entry: MealEntry) => void;
}

/** Today's food by meal, each line removable (with undo in the host screen). */
export function MealList({ entries, onRemove }: MealListProps) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => Math.round(value).toLocaleString(i18n.language);
  return (
    <Stack gap="lg">
      {groupByMeal(entries).map((group) => (
        <Stack key={group.mealType} gap="sm">
          <SectionHeader
            title={t(`eat.meals.${group.mealType}`)}
            meta={t('eat.mealTotal', { kcal: format(group.total.kcal) })}
          />
          {group.entries.map((entry) => (
            <ListRow
              key={entry.id}
              title={entry.name}
              subtitle={t('eat.entryDetail', { grams: format(entry.grams) })}
              value={t('eat.mealTotal', { kcal: format(entry.nutrients.kcal) })}
              trailing={
                <IconButton
                  icon="delete"
                  tone="secondary"
                  accessibilityLabel={t('eat.deleteEntry', { name: entry.name })}
                  onPress={() => onRemove(entry)}
                />
              }
            />
          ))}
        </Stack>
      ))}
    </Stack>
  );
}
