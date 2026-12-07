import { highlightToday, type HealthSeries } from '@fitness/core';
import { Card, Sparkline, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { now } from '@/lib/clock';
import { startOfLocalDay } from '@/lib/day';

import { useHealthFormat } from '../../hooks/use-health-format';

const WEEK_DAYS = 7;

/**
 * Apple Health style "Highlights": one sentence on how today's steps compare with the days
 * before, beside a small chart of the last week. Kind either way; nothing when there is no
 * earlier day to compare with.
 */
export function HighlightCard({ steps }: { steps: HealthSeries | undefined }) {
  const { t } = useTranslation();
  const format = useHealthFormat();
  const highlight = highlightToday(steps, startOfLocalDay(now()));
  if (!highlight || !steps) return null;
  return (
    <Card testID="health-highlight">
      <Stack direction="row" gap="md" align="center">
        <Sparkline values={steps.days.slice(-WEEK_DAYS).map((day) => day.value)} tone="move" />
        <Stack grow>
          <Text variant="labelStrong">
            {t(`healthHistory.highlight.${highlight.direction}`, {
              today: format.value('steps', highlight.today),
              usual: format.value('steps', Math.round(highlight.usual)),
            })}
          </Text>
        </Stack>
      </Stack>
    </Card>
  );
}
