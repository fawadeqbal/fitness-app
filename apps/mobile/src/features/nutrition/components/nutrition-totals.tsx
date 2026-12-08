import { totalForEntries, totalWaterMl } from '@fitness/core';
import { ErrorState, Skeleton, Stack } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useHealthAccess, useHealthTotalsToday } from '@/features/health';
import { now } from '@/lib/clock';
import { startOfLocalDay } from '@/lib/day';
import { newId } from '@/lib/ids';

import {
  useMealsOn,
  useNutritionGoals,
  useRemoveWater,
  useSaveWater,
  useWaterOn,
} from '../hooks/use-nutrition';
import { CaloriesCard } from './calories-card';
import { WaterCard } from './water-card';

export interface NutritionTotalsProps {
  /** The screen's undo runner (useUndoable), so water logs get the Undo toast. */
  run: (message: string, action: () => void, undo: () => void) => void;
}

/**
 * Today's food and water against their goals: calories left (with what Health Connect says was
 * burned) and the water cups. Lives on Your day, so Eat stays about logging.
 */
export function NutritionTotals({ run }: NutritionTotalsProps) {
  const { t } = useTranslation();
  const today = startOfLocalDay(now());
  const meals = useMealsOn(today);
  const water = useWaterOn(today);
  const goals = useNutritionGoals();
  const saveWater = useSaveWater();
  const removeWater = useRemoveWater();
  const access = useHealthAccess();
  const healthTotals = useHealthTotalsToday();
  const isBurnedShared =
    access.data?.availability === 'available' && access.data.granted.includes('activeCalories');
  const dailyGoals = goals.data?.goals;
  const drinks = water.data ?? [];
  const lastDrink = drinks.at(-1);

  if (meals.isPending || goals.isPending) {
    return <Skeleton accessibilityLabel={t('common.loading')} lines={3} />;
  }
  if (meals.isError || !dailyGoals) {
    return (
      <ErrorState
        message={t('eat.loadError')}
        retryLabel={t('common.retry')}
        onRetry={() => void meals.refetch()}
      />
    );
  }
  const addWater = (amountMl: number) => {
    const entry = { id: newId(), loggedAt: now(), amountMl };
    run(
      t('eat.water.added', { ml: amountMl }),
      () => saveWater.mutate(entry),
      () => removeWater.mutate(entry.id),
    );
  };
  return (
    <Stack gap="md">
      <CaloriesCard
        eaten={totalForEntries(meals.data)}
        goals={dailyGoals}
        burnedKcal={isBurnedShared ? Math.round(healthTotals.activeCalories ?? 0) : null}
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
    </Stack>
  );
}
