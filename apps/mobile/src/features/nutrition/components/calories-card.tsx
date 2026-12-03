import type { Nutrients, NutritionGoals } from '@fitness/core';
import { Card, ProgressBar, ProgressRing, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface CaloriesCardProps {
  eaten: Nutrients;
  goals: NutritionGoals;
}

const RING_DIAMETER = 112;
const RING_STROKE = 12;
const MACROS = ['proteinG', 'carbsG', 'fatG'] as const;
const MACRO_NAME = { proteinG: 'protein', carbsG: 'carbs', fatG: 'fat' } as const;

/** Calories against the target, and the three macros. Numbers always sit next to the graphics. */
export function CaloriesCard({ eaten, goals }: CaloriesCardProps) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => Math.round(value).toLocaleString(i18n.language);
  const left = goals.kcal - eaten.kcal;
  return (
    <Card variant="eat">
      <Stack direction="row" gap="lg" align="center">
        <ProgressRing
          diameter={RING_DIAMETER}
          strokeWidth={RING_STROKE}
          rings={[{ progress: eaten.kcal / goals.kcal, tone: 'eat' }]}
          accessibilityLabel={t('eat.caloriesA11y', { eaten: eaten.kcal, goal: goals.kcal })}
        />
        <Stack gap="xs" grow>
          <Text variant="numericM">
            {t('eat.eaten', { eaten: format(eaten.kcal), goal: format(goals.kcal) })}
          </Text>
          <Text variant="bodyStrong">
            {left >= 0
              ? t('eat.caloriesLeft', { value: format(left) })
              : t('eat.caloriesOver', { value: format(-left) })}
          </Text>
        </Stack>
      </Stack>
      <Stack gap="sm">
        {MACROS.map((macro) => {
          const name = t(`eat.macros.${MACRO_NAME[macro]}`);
          return (
            <Stack key={macro} gap="xxs">
              <Stack direction="row" justify="between">
                <Text variant="label">{name}</Text>
                <Text variant="label" tone="secondary">
                  {t('eat.macros.value', {
                    value: format(eaten[macro]),
                    goal: format(goals[macro]),
                  })}
                </Text>
              </Stack>
              <ProgressBar
                tone="eat"
                progress={goals[macro] > 0 ? eaten[macro] / goals[macro] : 0}
                accessibilityLabel={t('eat.macros.a11y', {
                  name,
                  value: format(eaten[macro]),
                  goal: format(goals[macro]),
                })}
              />
            </Stack>
          );
        })}
      </Stack>
    </Card>
  );
}
