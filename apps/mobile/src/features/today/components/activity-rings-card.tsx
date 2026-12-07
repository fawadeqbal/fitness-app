import { activityProgress, ACTIVITY_GOALS, type ActivityDay } from '@fitness/core';
import { ActivityRings, Card, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface ActivityRingsCardProps {
  today: ActivityDay;
  /** Monday to Sunday; days ahead show empty rings. */
  week: readonly ActivityDay[];
  /** How to fill Move and Steps: connect Health Connect, or share more in it; null when filled. */
  healthHint: 'connect' | 'share' | null;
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
 * beside them (never colour alone), and a strip of this week's rings under them.
 */
export function ActivityRingsCard({ today, week, healthHint }: ActivityRingsCardProps) {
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
        {healthHint ? (
          <Text variant="label" tone="tertiary" testID="activity-connect-hint">
            {t(healthHint === 'connect' ? 'today.rings.connectHint' : 'today.rings.shareHint')}
          </Text>
        ) : null}
        <Stack direction="row" justify="between" testID="activity-week">
          {week.map((day) => {
            const dayProgress = activityProgress(day);
            const name = new Date(day.dayStart).toLocaleDateString(i18n.language, {
              weekday: 'narrow',
            });
            const isToday = day.dayStart === today.dayStart;
            return (
              <Stack key={day.dayStart} gap="xxs" align="center">
                <ActivityRings
                  {...dayProgress}
                  size="sm"
                  accessibilityLabel={t('today.rings.dayA11y', {
                    day: new Date(day.dayStart).toLocaleDateString(i18n.language, {
                      weekday: 'long',
                    }),
                    move: percent(dayProgress.move),
                    exercise: percent(dayProgress.exercise),
                    steps: percent(dayProgress.steps),
                  })}
                />
                <Text
                  variant={isToday ? 'captionStrong' : 'caption'}
                  tone={isToday ? 'primary' : 'tertiary'}
                >
                  {name}
                </Text>
              </Stack>
            );
          })}
        </Stack>
      </Stack>
    </Card>
  );
}
