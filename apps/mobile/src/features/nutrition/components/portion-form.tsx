import {
  mealTypeForHour,
  MEAL_TYPES,
  nutrientsForPortion,
  type Food,
  type Locale,
  type MealType,
} from '@fitness/core';
import { Button, Card, ChipGroup, Stack, Stepper, Text } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { now } from '@/lib/clock';
import { localHour } from '@/lib/day';

interface PortionFormProps {
  food: Food;
  locale: Locale;
  onAdd: (food: Food, grams: number, mealType: MealType) => void;
  onCancel: () => void;
}

const PORTION_STEPS = 4;
const GRAM_ROUNDING = 5;

/** Portion stepper (no typing needed) and meal choice, with live nutrients. */
export function PortionForm({ food, locale, onAdd, onCancel }: PortionFormProps) {
  const { t, i18n } = useTranslation();
  const step = Math.max(
    GRAM_ROUNDING,
    Math.round(food.servingG / PORTION_STEPS / GRAM_ROUNDING) * GRAM_ROUNDING,
  );
  const [grams, setGrams] = useState(food.servingG);
  const [mealType, setMealType] = useState<MealType>(() => mealTypeForHour(localHour(now())));
  const nutrients = nutrientsForPortion(food.per100g, grams);
  const format = (value: number) => value.toLocaleString(i18n.language);
  const meal = t(`eat.meals.${mealType}`);
  return (
    <Card variant="outlined">
      <Text variant="title" accessibilityRole="header">
        {food.name[locale]}
      </Text>
      <Stepper
        label={t('eat.log.portion')}
        value={format(grams)}
        unit={t('units.g')}
        decreaseLabel={t('eat.log.decreasePortion')}
        increaseLabel={t('eat.log.increasePortion')}
        onDecrease={() => setGrams((current) => Math.max(step, current - step))}
        onIncrease={() => setGrams((current) => current + step)}
        isDecreaseDisabled={grams <= step}
      />
      <Text variant="body" tone="secondary" accessibilityLiveRegion="polite">
        {t('eat.log.nutrients', {
          kcal: format(nutrients.kcal),
          protein: format(nutrients.proteinG),
          carbs: format(nutrients.carbsG),
          fat: format(nutrients.fatG),
        })}
      </Text>
      <Stack gap="xs">
        <Text variant="label">{t('eat.log.meal')}</Text>
        <ChipGroup
          label={t('eat.log.meal')}
          options={MEAL_TYPES.map((type) => ({ value: type, label: t(`eat.meals.${type}`) }))}
          value={mealType}
          onChange={(value) => value && setMealType(value)}
        />
      </Stack>
      <Button
        label={t('eat.log.add', { meal })}
        size="lg"
        onPress={() => onAdd(food, grams, mealType)}
      />
      <Button label={t('eat.log.change')} variant="ghost" onPress={onCancel} />
    </Card>
  );
}
