import type { Nutrients, NutritionGoals } from '@fitness/core';
import { Card, ProgressBar, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface CaloriesCardProps {
  eaten: Nutrients;
  goals: NutritionGoals;
}

const MACROS = ['proteinG', 'carbsG', 'fatG'] as const;
const MACRO_NAME = { proteinG: 'protein', carbsG: 'carbs', fatG: 'fat' } as const;

/** Calories left against the target, and the three macros. Numbers always sit next to the bars. */
export function CaloriesCard({ eaten, goals }: CaloriesCardProps) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => Math.round(value).toLocaleString(i18n.language);
  const left = goals.kcal - eaten.kcal;
  return (
    <Card>
      <Stack direction="row" justify="between" align="end" gap="md">
        <Stack>
          <Text variant="label" tone="tertiary">
            {left >= 0 ? t('eat.leftToday') : t('eat.overToday')}
          </Text>
          <Text
            variant="numericHero"
            accessibilityLabel={
              left >= 0
                ? t('eat.caloriesLeft', { value: format(left) })
                : t('eat.caloriesOver', { value: format(-left) })
            }
          >
            {format(Math.abs(left))}
            <Text variant="bodyStrong" tone="tertiary">
              {` ${t('eat.kcalUnit')}`}
            </Text>
          </Text>
        </Stack>
        <Stack align="end">
          <Text variant="label" tone="tertiary" align="end">
            {t('eat.eatenShort', { value: format(eaten.kcal) })}
          </Text>
          <Text variant="label" tone="tertiary" align="end">
            {t('eat.goalShort', { value: format(goals.kcal) })}
          </Text>
        </Stack>
      </Stack>
      <ProgressBar
        tone="eat"
        thickness="lg"
        progress={eaten.kcal / goals.kcal}
        accessibilityLabel={t('eat.caloriesA11y', { eaten: eaten.kcal, goal: goals.kcal })}
      />
      <Stack direction="row" gap="md">
        {MACROS.map((macro) => {
          const name = t(`eat.macros.${MACRO_NAME[macro]}`);
          return (
            <Stack key={macro} gap="xs" grow>
              <Stack>
                <Text variant="caption" tone="tertiary">
                  {name}
                </Text>
                <Text variant="numericS">
                  {format(eaten[macro])}
                  <Text variant="label" tone="tertiary">
                    {t('eat.macros.ofGoal', { goal: format(goals[macro]) })}
                  </Text>
                </Text>
              </Stack>
              <ProgressBar
                tone="eat"
                thickness="sm"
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
