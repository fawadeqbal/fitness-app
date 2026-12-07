import { totalForEntries, totalWaterMl, type MealEntry } from '@fitness/core';
import {
  Button,
  EmptyState,
  ErrorState,
  ListRow,
  Screen,
  ScreenHeader,
  Section,
  Skeleton,
  Toast,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useUndoable } from '@/hooks/use-undoable';
import { now } from '@/lib/clock';
import { startOfLocalDay } from '@/lib/day';
import { newId } from '@/lib/ids';

import { CaloriesCard } from '../components/calories-card';
import { MealList } from '../components/meal-list';
import { WaterCard } from '../components/water-card';
import {
  useMealsOn,
  useNutritionGoals,
  useRemoveMeal,
  useRemoveWater,
  useSaveMeal,
  useSaveWater,
  useWaterOn,
} from '../hooks/use-nutrition';

/** Eat tab: today's calories, water and meals. One primary action: log food. */
export function EatScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const today = startOfLocalDay(now());
  const meals = useMealsOn(today);
  const water = useWaterOn(today);
  const goals = useNutritionGoals();
  const saveMeal = useSaveMeal();
  const removeMeal = useRemoveMeal();
  const saveWater = useSaveWater();
  const removeWater = useRemoveWater();
  const { toast, run } = useUndoable();

  const dailyGoals = goals.data?.goals;
  const drinks = water.data ?? [];
  const lastDrink = drinks.at(-1);

  const addWater = (amountMl: number) => {
    const entry = { id: newId(), loggedAt: now(), amountMl };
    run(
      t('eat.water.added', { ml: amountMl }),
      () => saveWater.mutate(entry),
      () => removeWater.mutate(entry.id),
    );
  };
  const removeEntry = (entry: MealEntry) =>
    run(
      t('eat.entryRemoved', { name: entry.name }),
      () => removeMeal.mutate(entry.id),
      () => saveMeal.mutate(entry),
    );

  return (
    <Screen
      header={<ScreenHeader title={t('eat.title')} />}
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
      {meals.isPending || goals.isPending ? (
        <Skeleton accessibilityLabel={t('common.loading')} lines={4} />
      ) : null}
      {meals.isError ? (
        <ErrorState
          message={t('eat.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => void meals.refetch()}
        />
      ) : null}
      {meals.isSuccess && dailyGoals ? (
        <>
          <CaloriesCard eaten={totalForEntries(meals.data)} goals={dailyGoals} />
          <Button
            label={t('eat.logFood')}
            leadingIcon="add"
            onPress={() => router.push('/eat/log')}
          />
          <WaterCard
            drunkMl={totalWaterMl(drinks)}
            goalMl={dailyGoals.waterMl}
            onAdd={addWater}
            onRemoveLast={
              lastDrink
                ? () =>
                    run(
                      t('eat.water.removeLast'),
                      () => removeWater.mutate(lastDrink.id),
                      () => saveWater.mutate(lastDrink),
                    )
                : undefined
            }
          />
          <Section
            title={t('eat.dayTitle')}
            {...(meals.data.length > 0
              ? { meta: t('layout.eat.mealsMeta', { count: meals.data.length }) }
              : {})}
          >
            {meals.data.length === 0 ? (
              <EmptyState
                icon="eat"
                illustration="plate"
                title={t('eat.emptyTitle')}
                body={t('eat.emptyBody')}
              />
            ) : (
              <MealList entries={meals.data} onRemove={removeEntry} />
            )}
          </Section>
          <ListRow
            icon="goal"
            title={t('eat.goalsLink')}
            onPress={() => router.push('/eat/goals')}
          />
        </>
      ) : null}
    </Screen>
  );
}
