import type { HealthHistory, HealthMetric, HistoryRange } from '@fitness/core';
import { ChartCard, LineChart } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useHealthFormat } from '../../hooks/use-health-format';

const MIN_LINE_POINTS = 2;

interface BodyCardProps {
  history: HealthHistory;
  granted: readonly HealthMetric[];
  range: HistoryRange;
}

/** Weigh-ins from Health Connect (scales, other apps) with the latest body fat underneath. */
export function BodyCard({ history, granted, range }: BodyCardProps) {
  const { t } = useTranslation();
  const format = useHealthFormat();
  const title = t('healthHistory.cards.body');
  const rangeName = t(`healthHistory.rangeNames.${range}`);
  const weight = history.weight;
  const bodyFat = granted.includes('bodyFat') ? history.bodyFat?.summary.latest : null;
  const points = (weight?.days ?? []).flatMap((day) =>
    day.value === null ? [] : [{ x: day.dayStart, y: day.value }],
  );
  if (points.length === 0 && !bodyFat) {
    return (
      <ChartCard
        title={title}
        emptyMessage={t('healthHistory.empty.body', { range: rangeName })}
        testID="health-body"
      />
    );
  }
  const latest = weight?.summary.latest ?? null;
  const delta = weight ? format.delta('weight', weight.summary, range) : undefined;
  const fatCaption = bodyFat
    ? `${t('healthHistory.metrics.bodyFat')} ${format.value('bodyFat', bodyFat.value)}${format.unit('bodyFat') ?? ''}`
    : undefined;
  return (
    <ChartCard
      title={title}
      testID="health-body"
      {...(latest
        ? { value: format.value('weight', latest.value), unit: format.unit('weight') ?? '' }
        : {})}
      {...(delta ? { delta } : {})}
      {...(fatCaption ? { caption: fatCaption } : {})}
    >
      {points.length >= MIN_LINE_POINTS ? (
        <LineChart
          points={points}
          trend={points}
          tone="brand"
          size="sm"
          formatY={(value) => format.value('weight', value)}
          formatX={(at) => format.shortDay(at)}
          accessibilityLabel={t('healthHistory.lineA11y', {
            name: t('healthHistory.metrics.weight'),
            range: rangeName,
            from: format.spoken('weight', points[0]?.y ?? null),
            to: format.spoken('weight', points.at(-1)?.y ?? null),
          })}
        />
      ) : null}
    </ChartCard>
  );
}
