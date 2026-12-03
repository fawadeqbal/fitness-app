import type { CalorieTarget, NutritionGoals } from '@fitness/core';
import { Card, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

/** The suggested targets, with kind notes when a safety guardrail changed them. */
export function GoalPreview({ goals }: { goals: NutritionGoals & CalorieTarget }) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => value.toLocaleString(i18n.language);
  return (
    <Card variant="brand">
      <Text variant="label" tone="secondary">
        {t('eat.goals.suggested')}
      </Text>
      <Text variant="title" accessibilityLiveRegion="polite">
        {t('eat.goals.kcalPerDay', { kcal: format(goals.kcal) })}
      </Text>
      <Stack gap="xxs">
        <Text variant="body">
          {t('eat.goals.macrosLine', {
            protein: format(goals.proteinG),
            carbs: format(goals.carbsG),
            fat: format(goals.fatG),
          })}
        </Text>
        <Text variant="body">{t('eat.goals.waterLine', { ml: format(goals.waterMl) })}</Text>
      </Stack>
      {goals.isFloored ? (
        <Text variant="body" accessibilityRole="alert">
          {t('eat.goals.floorNote', { kcal: format(goals.kcal) })}
        </Text>
      ) : null}
      {goals.isDeficitBlocked ? (
        <Text variant="body" accessibilityRole="alert">
          {t('eat.goals.minorNote')}
        </Text>
      ) : null}
    </Card>
  );
}
