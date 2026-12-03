import {
  nutrientsForPortion,
  ZERO_NUTRIENTS,
  type Food,
  type Locale,
  type MealEntry,
  type MealType,
} from '@fitness/core';
import { Screen, Text, Toast } from '@fitness/ui';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useUndoable } from '@/hooks/use-undoable';
import { now } from '@/lib/clock';
import { newId } from '@/lib/ids';

import { FoodPicker } from '../components/food-picker';
import { PortionForm } from '../components/portion-form';
import { QuickEntryForm } from '../components/quick-entry-form';
import { useRemoveMeal, useSaveMeal } from '../hooks/use-nutrition';

/** Search, pick a portion, add. Stays open so a whole meal can be logged in a row. */
export function LogFoodScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const locale: Locale = i18n.language === 'ur' ? 'ur' : 'en';
  const [picked, setPicked] = useState<Food | null>(null);
  const saveMeal = useSaveMeal();
  const removeMeal = useRemoveMeal();
  const { toast, run } = useUndoable();

  const log = (entry: MealEntry) =>
    run(
      t('eat.entryLogged', { name: entry.name }),
      () => saveMeal.mutate(entry),
      () => removeMeal.mutate(entry.id),
    );

  const addFood = (food: Food, grams: number, mealType: MealType) => {
    log({
      id: newId(),
      loggedAt: now(),
      mealType,
      foodId: food.id,
      name: food.name[locale],
      grams,
      nutrients: nutrientsForPortion(food.per100g, grams),
    });
    setPicked(null);
  };

  return (
    <Screen
      title={t('eat.log.title')}
      onBack={router.back}
      backLabel={t('common.back')}
      toast={
        toast ? (
          <Toast
            message={toast.message}
            icon="check"
            action={{ label: t('common.undo'), onPress: toast.onUndo }}
          />
        ) : undefined
      }
    >
      {picked ? (
        <PortionForm
          food={picked}
          locale={locale}
          onAdd={addFood}
          onCancel={() => setPicked(null)}
        />
      ) : (
        <>
          <FoodPicker locale={locale} onPick={setPicked} />
          <QuickEntryForm
            onAdd={({ name, kcal, mealType }) =>
              log({
                id: newId(),
                loggedAt: now(),
                mealType,
                foodId: null,
                name,
                grams: 0,
                nutrients: { ...ZERO_NUTRIENTS, kcal },
              })
            }
          />
        </>
      )}
    </Screen>
  );
}
