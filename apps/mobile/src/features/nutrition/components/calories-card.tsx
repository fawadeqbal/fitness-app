import type { Nutrients, NutritionGoals } from '@fitness/core';
import { ArcGauge, Card, MiniRing, Stack, Text, useCountUp, type RingTone } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface CaloriesCardProps {
  eaten: Nutrients;
  goals: NutritionGoals;
}

const MACROS = ['proteinG', 'carbsG', 'fatG'] as const;
const MACRO_NAME = { proteinG: 'protein', carbsG: 'carbs', fatG: 'fat' } as const;
/** Each macro gets its own colour so the three rings read apart; the name and grams sit below. */
const MACRO_TONE: Readonly<Record<(typeof MACROS)[number], RingTone>> = {
  proteinG: 'move',
  carbsG: 'xp',
  fatG: 'drink',
};

/** Calories left on a half-circle gauge, and a ring for each macro. Numbers always sit beside. */
export function CaloriesCard({ eaten, goals }: CaloriesCardProps) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => Math.round(value).toLocaleString(i18n.language);
  const left = goals.kcal - eaten.kcal;
  const shownLeft = useCountUp(Math.round(Math.abs(left)));
  return (
    <Card>
      <Stack align="center" gap="xs">
        <ArcGauge
          tone={left >= 0 ? 'eat' : 'move'}
          progress={goals.kcal > 0 ? eaten.kcal / goals.kcal : 0}
          accessibilityLabel={t('eat.caloriesA11y', { eaten: eaten.kcal, goal: goals.kcal })}
        >
          <Text
            variant="numericHero"
            align="center"
            accessibilityLabel={
              left >= 0
                ? t('eat.caloriesLeft', { value: format(left) })
                : t('eat.caloriesOver', { value: format(-left) })
            }
          >
            {format(shownLeft)}
          </Text>
          <Text variant="label" tone="tertiary" align="center">
            {left >= 0 ? t('eat.leftToday') : t('eat.overToday')}
          </Text>
        </ArcGauge>
        <Stack direction="row" gap="md" justify="center">
          <Text variant="label" tone="tertiary">
            {t('eat.eatenShort', { value: format(eaten.kcal) })}
          </Text>
          <Text variant="label" tone="tertiary">
            {t('eat.goalShort', { value: format(goals.kcal) })}
          </Text>
        </Stack>
      </Stack>
      <Stack direction="row" gap="sm">
        {MACROS.map((macro) => {
          const name = t(`eat.macros.${MACRO_NAME[macro]}`);
          return (
            <Stack key={macro} gap="xs" grow align="center">
              <MiniRing
                tone={MACRO_TONE[macro]}
                progress={goals[macro] > 0 ? eaten[macro] / goals[macro] : 0}
                accessibilityLabel={t('eat.macros.a11y', {
                  name,
                  value: format(eaten[macro]),
                  goal: format(goals[macro]),
                })}
              >
                <Text variant="numericS">{format(eaten[macro])}</Text>
              </MiniRing>
              <Text variant="caption" tone="tertiary" align="center">
                {name}
                {t('eat.macros.ofGoal', { goal: format(goals[macro]) })}
              </Text>
            </Stack>
          );
        })}
      </Stack>
    </Card>
  );
}
