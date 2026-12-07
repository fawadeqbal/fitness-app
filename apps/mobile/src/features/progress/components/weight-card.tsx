import {
  isHistoryLocked,
  pointsSince,
  trendChangeKg,
  weightTrend,
  type WeightEntry,
} from '@fitness/core';
import {
  Button,
  Card,
  ChartLegend,
  Icon,
  Illustration,
  LineChart,
  Segmented,
  Stack,
  Text,
} from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ProNudge, useEntitlements } from '@/features/pro';
import { now } from '@/lib/clock';
import { daysAgo } from '@/lib/day';

type Range = 'month' | 'quarter' | 'year';
const RANGE_DAYS: Readonly<Record<Range, number>> = { month: 30, quarter: 90, year: 365 };
const RANGES: readonly Range[] = ['month', 'quarter', 'year'];
const DEFAULT_RANGE: Range = 'quarter';
/** Fewer weigh-ins than this draw a lonely dot, not a trend: show what to do instead. */
const MIN_TREND_POINTS = 3;
const ONE_DECIMAL = { maximumFractionDigits: 1, minimumFractionDigits: 1 } as const;

interface WeightCardProps {
  entries: readonly WeightEntry[];
  onLog: () => void;
}

/** Weight with a smoothed trend (daily noise fades) over a chosen range. */
export function WeightCard({ entries, onLog }: WeightCardProps) {
  const { t, i18n } = useTranslation();
  const plan = useEntitlements();
  const [picked, setPicked] = useState<Range | null>(null);
  const isLocked = (value: Range) => isHistoryLocked(RANGE_DAYS[value], plan);
  // Free starts on a range it can see; a range the person picks wins.
  const range = picked ?? (isLocked(DEFAULT_RANGE) ? 'month' : DEFAULT_RANGE);
  const kg = (value: number) => value.toLocaleString(i18n.language, ONE_DECIMAL);
  const points = pointsSince(weightTrend(entries), daysAgo(RANGE_DAYS[range], now()));
  const latest = points.at(-1);
  const change = trendChangeKg(points);
  const unit = t('units.kg');
  const rangeName = t(`progress.weight.rangeNames.${range}`);
  const hasTrend = entries.length >= MIN_TREND_POINTS;
  const isRangeLocked = isLocked(range);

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
          {hasTrend && !isRangeLocked ? (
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
          ) : null}
        </Stack>
        {hasTrend ? (
          <Segmented
            label={t('progress.weight.rangeLabel')}
            isCompact
            options={RANGES.map((value) => ({
              value,
              label: isLocked(value)
                ? t('pro.lockedRange', { range: t(`progress.weight.ranges.${value}`) })
                : t(`progress.weight.ranges.${value}`),
            }))}
            value={range}
            onChange={setPicked}
          />
        ) : null}
      </Stack>
      {hasTrend && isRangeLocked ? (
        <ProNudge message={t('pro.nudge.history', { count: plan.historyDays ?? 0 })} />
      ) : hasTrend && points.length > 0 ? (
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
        <Stack gap="xxs">
          <Stack align="center">
            <Illustration name="scale" />
          </Stack>
          <Text variant="bodyStrong">{t('play.weight.fewTitle')}</Text>
          <Text variant="callout" tone="tertiary">
            {entries.length === 0 ? t('progress.weight.emptyBody') : t('play.weight.fewBody')}
          </Text>
        </Stack>
      )}
      <Button
        label={t('progress.weight.log')}
        leadingIcon="scale"
        variant={hasTrend ? 'secondary' : 'primary'}
        onPress={onLog}
      />
    </Card>
  );
}
