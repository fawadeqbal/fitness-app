import { pointsSince, trendChangeKg, weightTrend, type WeightEntry } from '@fitness/core';
import { Button, Card, ChartLegend, Icon, LineChart, Segmented, Stack, Text } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { now } from '@/lib/clock';
import { daysAgo } from '@/lib/day';

type Range = 'month' | 'quarter' | 'year';
const RANGE_DAYS: Readonly<Record<Range, number>> = { month: 30, quarter: 90, year: 365 };
const RANGES: readonly Range[] = ['month', 'quarter', 'year'];
const ONE_DECIMAL = { maximumFractionDigits: 1, minimumFractionDigits: 1 } as const;

interface WeightCardProps {
  entries: readonly WeightEntry[];
  onLog: () => void;
}

/** Weight with a smoothed trend (daily noise fades) over a chosen range. */
export function WeightCard({ entries, onLog }: WeightCardProps) {
  const { t, i18n } = useTranslation();
  const [range, setRange] = useState<Range>('quarter');
  const kg = (value: number) => value.toLocaleString(i18n.language, ONE_DECIMAL);
  const points = pointsSince(weightTrend(entries), daysAgo(RANGE_DAYS[range], now()));
  const latest = points.at(-1);
  const change = trendChangeKg(points);
  const unit = t('units.kg');
  const rangeName = t(`progress.weight.rangeNames.${range}`);

  return (
    <Card>
      <Stack direction="row" gap="md" align="start">
        <Stack grow>
          <Text variant="label" tone="tertiary">
            {t('progress.weight.title')}
          </Text>
          <Text variant="display">
            {latest ? kg(latest.trendKg) : '–'}
            {latest ? (
              <Text variant="bodyStrong" tone="tertiary">
                {` ${unit}`}
              </Text>
            ) : null}
          </Text>
          <Stack direction="row" gap="xs" align="center">
            {change !== null ? (
              <Icon
                name={change <= 0 ? 'trendingDown' : 'trendingUp'}
                size="sm"
                tone={change <= 0 ? 'success' : 'tertiary'}
              />
            ) : null}
            <Text
              variant="labelStrong"
              tone={change !== null && change <= 0 ? 'success' : 'tertiary'}
            >
              {change === null
                ? t('progress.weight.noChange')
                : t('progress.weight.change', {
                    value: `${change > 0 ? '+' : ''}${kg(change)}`,
                    unit,
                    range: rangeName,
                  })}
            </Text>
          </Stack>
        </Stack>
        <Segmented
          label={t('progress.weight.rangeLabel')}
          isCompact
          options={RANGES.map((value) => ({ value, label: t(`progress.weight.ranges.${value}`) }))}
          value={range}
          onChange={setRange}
        />
      </Stack>
      {points.length > 0 ? (
        <>
          <LineChart
            points={points.map((p) => ({ x: p.at, y: p.weightKg }))}
            trend={points.map((p) => ({ x: p.at, y: p.trendKg }))}
            formatY={(value) => kg(value)}
            formatX={(at) =>
              new Date(at).toLocaleDateString(i18n.language, { day: 'numeric', month: 'short' })
            }
            accessibilityLabel={t('progress.weight.chartA11y', {
              range: rangeName,
              from: kg(points[0]?.trendKg ?? 0),
              to: kg(latest?.trendKg ?? 0),
              unit,
            })}
          />
          <ChartLegend
            items={[
              { label: t('progress.weight.legendDots'), mark: 'dot' },
              { label: t('progress.weight.legendLine'), mark: 'line' },
            ]}
          />
        </>
      ) : (
        <Text variant="callout" tone="tertiary">
          {t('progress.weight.emptyBody')}
        </Text>
      )}
      <Button
        label={t('progress.weight.log')}
        leadingIcon="scale"
        variant="secondary"
        onPress={onLog}
      />
    </Card>
  );
}
