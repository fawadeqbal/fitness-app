import { groupByMeal, type MealEntry, type MealType } from '@fitness/core';
import {
  IconButton,
  ListGroup,
  ListRow,
  Stack,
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

/**
 * Today's food as inset grouped lists, iOS style: one group per meal with its total, then each
 * food with its grams and a remove button (with undo in the host screen).
 */
export function MealList({ entries, onRemove }: MealListProps) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => Math.round(value).toLocaleString(i18n.language);
  return (
    <Stack gap="sm">
      {groupByMeal(entries).map((group) => (
        <ListGroup key={group.mealType}>
          <ListRow
            isFlat
            icon={MEAL_BADGE[group.mealType].icon}
            iconBadge={MEAL_BADGE[group.mealType].tone}
            isIconFilled
            title={t(`eat.meals.${group.mealType}`)}
            value={t('eat.mealTotal', { kcal: format(group.total.kcal) })}
            testID={`meal-${group.mealType}`}
          />
          {group.entries.map((entry) => (
            <ListRow
              key={entry.id}
              isFlat
              title={entry.name}
              subtitle={t('eat.entryDetail', { grams: format(entry.grams) })}
              value={t('eat.mealTotal', { kcal: format(entry.nutrients.kcal) })}
              trailing={
                <IconButton
                  icon="delete"
                  size="sm"
                  tone="tertiary"
                  isQuiet
                  accessibilityLabel={t('eat.deleteEntry', { name: entry.name })}
                  onPress={() => onRemove(entry)}
                />
              }
            />
          ))}
        </ListGroup>
      ))}
    </Stack>
  );
}
