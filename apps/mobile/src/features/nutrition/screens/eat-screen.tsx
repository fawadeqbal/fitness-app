import type { MealEntry } from '@fitness/core';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  ListRow,
  Screen,
  ScreenHeader,
  Section,
  Skeleton,
  Text,
  Toast,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useUndoable } from '@/hooks/use-undoable';
import { now } from '@/lib/clock';
import { startOfLocalDay } from '@/lib/day';
import { newId } from '@/lib/ids';

import { GLASS_ML } from '../components/water-card';
import { MealList } from '../components/meal-list';
import {
  useMealsOn,
  useRemoveMeal,
  useRemoveWater,
  useSaveMeal,
  useSaveWater,
} from '../hooks/use-nutrition';

/**
 * Eat tab, kept to logging: "What did you eat?" with one primary action, a glass of water in one
 * tap, and today's meals. Calories left and the water cups live on Your day (Day summary).
 */
export function EatScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const today = startOfLocalDay(now());
  const meals = useMealsOn(today);
  const saveMeal = useSaveMeal();
  const removeMeal = useRemoveMeal();
  const saveWater = useSaveWater();
  const removeWater = useRemoveWater();
  const { toast, run } = useUndoable();
  const date = new Date(today).toLocaleDateString(i18n.language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const addGlass = () => {
    const entry = { id: newId(), loggedAt: now(), amountMl: GLASS_ML };
    run(
      t('eat.water.added', { ml: GLASS_ML }),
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
      header={
        <ScreenHeader
          title={t('eat.title')}
          subtitle={date}
          actions={
            <Button
              label={t('look.eat.summary')}
              variant="secondary"
              size="sm"
              leadingIcon="info"
              onPress={() => router.push('/your-day')}
              testID="eat-summary"
            />
          }
        />
      }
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
      <Card variant="brand">
        <Text variant="titleLarge" accessibilityRole="header">
          {t('look.eat.heroTitle')}
        </Text>
        <Text variant="callout" tone="secondary">
          {t('look.eat.heroBody')}
        </Text>
        <Button
          label={t('eat.logFood')}
          leadingIcon="add"
          size="lg"
          onPress={() => router.push('/eat/log')}
        />
      </Card>
      <ListRow
        icon="drink"
        title={t('look.eat.addGlass')}
        accessibilityHint={t('eat.water.addGlass', { ml: GLASS_ML })}
        onPress={addGlass}
        testID="eat-add-glass"
      />
      {meals.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={4} /> : null}
      {meals.isError ? (
        <ErrorState
          message={t('eat.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => void meals.refetch()}
        />
      ) : null}
      {meals.isSuccess ? (
        <Section title={t('eat.dayTitle')}>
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
      ) : null}
      <ListRow icon="goal" title={t('eat.goalsLink')} onPress={() => router.push('/eat/goals')} />
    </Screen>
  );
}
