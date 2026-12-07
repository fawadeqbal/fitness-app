import type { Nutrients, NutritionGoals } from '@fitness/core';
import { Card, CardHeader, MiniRing, Stack, Text, useCountUp, type RingTone } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface CaloriesCardProps {
  eaten: Nutrients;
  goals: NutritionGoals;
  /** Active calories from Health Connect today; null when not shared. Shown, never added. */
  burnedKcal: number | null;
}

const MACROS = ['proteinG', 'carbsG', 'fatG'] as const;
const MACRO_NAME = { proteinG: 'protein', carbsG: 'carbs', fatG: 'fat' } as const;
/** Each macro gets its own colour so the three rings read apart; the name and grams sit below. */
const MACRO_TONE: Readonly<Record<(typeof MACROS)[number], RingTone>> = {
  proteinG: 'move',
  carbsG: 'xp',
  fatG: 'drink',
};

/**
 * Apple Health style: calories left inside a ring, with goal, eaten and (from Health Connect)
 * burned beside it, and a ring per macro under it. Burned calories are shown for context only:
 * they never raise the target (calorie safety).
 */
export function CaloriesCard({ eaten, goals, burnedKcal }: CaloriesCardProps) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => Math.round(value).toLocaleString(i18n.language);
  const left = goals.kcal - eaten.kcal;
  const shownLeft = useCountUp(Math.round(Math.abs(left)));
  const rows = [
    { key: 'goal', label: t('eat.goalRow'), value: goals.kcal, tone: 'secondary' as const },
    { key: 'eaten', label: t('eat.eatenRow'), value: eaten.kcal, tone: 'secondary' as const },
    ...(burnedKcal === null
      ? []
      : [{ key: 'burned', label: t('eat.burnedRow'), value: burnedKcal, tone: 'move' as const }]),
  ];
  return (
    <Card testID="calories-card">
      <Stack gap="md">
        <CardHeader icon="eat" tone="eat" label={t('eat.calories')} stamp={t('eat.today')} />
        <Stack direction="row" gap="lg" align="center">
          <MiniRing
            size="calories"
            tone={left >= 0 ? 'eat' : 'move'}
            progress={goals.kcal > 0 ? eaten.kcal / goals.kcal : 0}
            accessibilityLabel={t('eat.caloriesA11y', { eaten: eaten.kcal, goal: goals.kcal })}
          >
            <Text
              variant="numericM"
              align="center"
              isFit
              accessibilityLabel={
                left >= 0
                  ? t('eat.caloriesLeft', { value: format(left) })
                  : t('eat.caloriesOver', { value: format(-left) })
              }
            >
              {format(shownLeft)}
            </Text>
            <Text variant="caption" tone="tertiary" align="center" isFit>
              {left >= 0 ? t('eat.kcalLeft') : t('eat.kcalOver')}
            </Text>
          </MiniRing>
          <Stack grow gap="xs">
            {rows.map((row) => (
              <Stack key={row.key} direction="row" justify="between" gap="sm">
                <Text variant="label" tone={row.tone}>
                  {row.label}
                </Text>
                <Text variant="labelStrong">{format(row.value)}</Text>
              </Stack>
            ))}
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
                  <Text variant="numericS" isFit>
                    {format(eaten[macro])}
                  </Text>
                </MiniRing>
                <Text variant="caption" tone="tertiary" align="center">
                  {name}
                  {t('eat.macros.ofGoal', { goal: format(goals[macro]) })}
                </Text>
              </Stack>
            );
          })}
        </Stack>
      </Stack>
    </Card>
  );
}
