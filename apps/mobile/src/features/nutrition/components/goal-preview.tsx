import type { CalorieTarget, NutritionGoals } from '@fitness/core';
import { Card, ListGroup, ListRow, Stack, Text, type IconName } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

type RowTone = 'move' | 'eat' | 'xp' | 'drink';

/**
 * The suggested targets, iOS style: the calorie number big, then macros and water as a grouped
 * list. Kind notes say when a safety guardrail changed them.
 */
export function GoalPreview({ goals }: { goals: NutritionGoals & CalorieTarget }) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => value.toLocaleString(i18n.language);
  const rows: readonly { key: string; icon: IconName; tone: RowTone; value: string }[] = [
    {
      key: 'protein',
      icon: 'eat',
      tone: 'move',
      value: t('eat.goals.grams', { value: format(goals.proteinG) }),
    },
    {
      key: 'carbs',
      icon: 'eat',
      tone: 'xp',
      value: t('eat.goals.grams', { value: format(goals.carbsG) }),
    },
    {
      key: 'fat',
      icon: 'eat',
      tone: 'eat',
      value: t('eat.goals.grams', { value: format(goals.fatG) }),
    },
  ];
  return (
    <Stack gap="md">
      <Card>
        <Stack gap="xxs" align="center">
          <Text variant="label" tone="tertiary">
            {t('eat.goals.caloriesADay')}
          </Text>
          <Text
            variant="numericL"
            accessibilityLabel={t('eat.goals.kcalPerDay', { kcal: format(goals.kcal) })}
            accessibilityLiveRegion="polite"
          >
            {format(goals.kcal)}
          </Text>
          <Text variant="caption" tone="tertiary" align="center">
            {t('eat.goals.suggested')}
          </Text>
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
      <ListGroup>
        {rows.map((row) => (
          <ListRow
            key={row.key}
            isFlat
            icon={row.icon}
            iconBadge={row.tone}
            isIconFilled
            title={t(`eat.macros.${row.key}` as 'eat.macros.protein')}
            value={row.value}
          />
        ))}
        <ListRow
          isFlat
          icon="drink"
          iconBadge="drink"
          isIconFilled
          title={t('eat.water.title')}
          value={t('eat.goals.millilitres', { value: format(goals.waterMl) })}
        />
      </ListGroup>
    </Stack>
  );
}
