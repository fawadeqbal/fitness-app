import { groupByMeal, type MealEntry, type MealType } from '@fitness/core';
import {
  Card,
  IconBadge,
  IconButton,
  Stack,
  Text,
  type IconBadgeTone,
  type IconName,
} from '@fitness/ui';
import { useTranslation } from 'react-i18next';

/** Each meal has its own picture and colour, so the list reads at a glance (the name is beside it). */
const MEAL_BADGE: Readonly<Record<MealType, { icon: IconName; tone: IconBadgeTone }>> = {
  breakfast: { icon: 'earlyBird', tone: 'xp' },
  lunch: { icon: 'eat', tone: 'eat' },
  dinner: { icon: 'night', tone: 'brand' },
  snack: { icon: 'bolt', tone: 'move' },
};

interface MealListProps {
  entries: readonly MealEntry[];
  onRemove: (entry: MealEntry) => void;
}

/** Today's food, one card per meal, each line removable (with undo in the host screen). */
export function MealList({ entries, onRemove }: MealListProps) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => Math.round(value).toLocaleString(i18n.language);
  return (
    <Stack gap="sm">
      {groupByMeal(entries).map((group) => (
        <Card key={group.mealType}>
          <Stack direction="row" gap="md" align="center">
            <IconBadge
              icon={MEAL_BADGE[group.mealType].icon}
              tone={MEAL_BADGE[group.mealType].tone}
              isFilled
            />
            <Stack grow>
              <Text variant="bodyStrong" accessibilityRole="header">
                {t(`eat.meals.${group.mealType}`)}
              </Text>
            </Stack>
            <Text variant="numericS">{t('eat.mealTotal', { kcal: format(group.total.kcal) })}</Text>
          </Stack>
          <Stack gap="xxs">
            {group.entries.map((entry) => (
              <Stack key={entry.id} direction="row" gap="sm" align="center">
                <Stack grow>
                  <Text variant="label" tone="secondary" numberOfLines={1}>
                    {entry.name}
                  </Text>
                </Stack>
                <Text variant="label" tone="tertiary">
                  {t('eat.entryDetail', { grams: format(entry.grams) })}
                </Text>
                <IconButton
                  icon="delete"
                  size="sm"
                  tone="tertiary"
                  isQuiet
                  accessibilityLabel={t('eat.deleteEntry', { name: entry.name })}
                  onPress={() => onRemove(entry)}
                />
              </Stack>
            ))}
          </Stack>
        </Card>
      ))}
    </Stack>
  );
}
