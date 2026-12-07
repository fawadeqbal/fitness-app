import type { PlannedExercise } from '@fitness/core';
import { BodyMap, Card, Pill, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

/** The few muscles worth naming as chips; the body figure shows the rest. */
const MAX_CHIPS = 3;

export interface PreviewSummaryProps {
  name: string;
  minutes: number;
  week: number;
  day: number;
  items: readonly PlannedExercise[];
}

/** Top of the workout preview: the body with today's muscles lit, the name and the size of the job. */
export function PreviewSummary({ name, minutes, week, day, items }: PreviewSummaryProps) {
  const { t } = useTranslation();
  const primary = [...new Set(items.flatMap((item) => item.exercise.primaryMuscles))];
  const secondary = [...new Set(items.flatMap((item) => item.exercise.secondaryMuscles))].filter(
    (muscle) => !primary.includes(muscle),
  );
  const sets = items.reduce((total, item) => total + item.sets, 0);
  return (
    <Card>
      <Stack direction="row" gap="lg" align="center">
        <BodyMap
          side="front"
          size="sm"
          mode={{ kind: 'highlight', primary, secondary }}
          accessibilityLabel=""
        />
        <Stack gap="xs" grow>
          <Text variant="title" accessibilityRole="header">
            {name}
          </Text>
          <Text variant="label" tone="tertiary">
            {t('preview.summary', { count: items.length, sets, minutes })}
          </Text>
          <Text variant="label" tone="tertiary">
            {t('preview.week', { week, day })}
          </Text>
          <Stack direction="row" gap="xs" wrap>
            {primary.slice(0, MAX_CHIPS).map((muscle) => (
              <Pill key={muscle} tone="move">
                {t(`library.muscles.${muscle}`)}
              </Pill>
            ))}
          </Stack>
        </Stack>
      </Stack>
    </Card>
  );
}
