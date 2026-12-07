import { activityProgress, ACTIVITY_GOALS, type ActivityDay } from '@fitness/core';
import { ActivityRings, Card, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface ActivityRingsCardProps {
  today: ActivityDay;
}

interface Row {
  key: 'move' | 'exercise' | 'steps';
  tone: 'move' | 'eat' | 'drink';
  value: number | null;
  goal: number;
  unit: string;
}

const PERCENT = 100;

/**
 * Apple Fitness style: Move (active kcal), Exercise (minutes) and Steps rings with their numbers
 * beside them (never colour alone). Nothing else: the week's history lives on Progress.
 */
export function ActivityRingsCard({ today }: ActivityRingsCardProps) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => value.toLocaleString(i18n.language);
  const rows: Row[] = [
    {
      key: 'move',
      tone: 'move',
      value: today.moveKcal,
      goal: ACTIVITY_GOALS.moveKcal,
      unit: t('today.units.kcal'),
    },
    {
      key: 'exercise',
      tone: 'eat',
      value: today.exerciseMin,
      goal: ACTIVITY_GOALS.exerciseMin,
      unit: t('today.units.min'),
    },
    {
      key: 'steps',
      tone: 'drink',
      value: today.steps,
      goal: ACTIVITY_GOALS.steps,
      unit: '',
    },
  ];
  const progress = activityProgress(today);
  const spokenValue = (value: number | null) =>
    value === null ? t('today.rings.noData') : format(value);
  const percent = (value: number) => Math.round(Math.min(1, value) * PERCENT);
  return (
    <Card testID="activity-rings">
      <Stack gap="md">
        <Stack direction="row" gap="lg" align="center">
          <ActivityRings
            {...progress}
            accessibilityLabel={t('today.rings.activityA11y', {
              move: spokenValue(today.moveKcal),
              moveGoal: format(ACTIVITY_GOALS.moveKcal),
              exercise: format(today.exerciseMin),
              exerciseGoal: format(ACTIVITY_GOALS.exerciseMin),
              steps: spokenValue(today.steps),
              stepsGoal: format(ACTIVITY_GOALS.steps),
            })}
          />
          <Stack gap="sm" grow>
            {rows.map((row) => (
              <Stack key={row.key} testID={`ring-${row.key}`}>
                <Text variant="captionStrong" tone={row.tone}>
                  {t(`today.rings.${row.key}`)}
                </Text>
                <Text variant="numericS">
                  {row.value === null ? '–' : format(row.value)}
                  <Text variant="label" tone="tertiary">
                    {t('today.rings.ofGoal', { goal: format(row.goal), unit: row.unit }).trimEnd()}
                  </Text>
                </Text>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </Stack>
    </Card>
  );
}
