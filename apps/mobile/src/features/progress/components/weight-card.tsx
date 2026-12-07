import {
  isHistoryLocked,
  pointsSince,
  trendChangeKg,
  weightTrend,
  type WeightEntry,
} from '@fitness/core';
import {
  Button,
  ChartCard,
  ChartLegend,
  IconBadge,
  LineChart,
  METRIC_EMPTY,
  Segmented,
  Stack,
  Text,
  type TrendDeltaValue,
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
  /** The log and Health Connect weigh-ins together (useBodyWeights). */
  entries: readonly WeightEntry[];
  /** The latest body fat from Health Connect, shown under the weight. */
  bodyFatPercent?: number | undefined;
  onLog: () => void;
}

/** Weight with a smoothed trend (daily noise fades) over a chosen range. */
export function WeightCard({ entries, bodyFatPercent, onLog }: WeightCardProps) {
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

  const delta: TrendDeltaValue | undefined =
    change === null
      ? undefined
      : {
          direction: change < 0 ? 'down' : change > 0 ? 'up' : 'flat',
          label: t('progress.weight.change', {
            value: `${change > 0 ? '+' : ''}${kg(change)}`,
            unit,
            range: rangeName,
          }),
          isGood: change <= 0,
        };
  const isShowingTrend = hasTrend && !isRangeLocked;
  const bodyFat =
    bodyFatPercent === undefined
      ? undefined
      : t('progress.weight.bodyFat', {
          value: bodyFatPercent.toLocaleString(i18n.language, { maximumFractionDigits: 1 }),
        });
  const caption =
    [isShowingTrend && !delta ? t('progress.weight.noChange') : undefined, bodyFat]
      .filter(Boolean)
      .join(' · ') || undefined;
  return (
    <ChartCard
      title={t('progress.weight.title')}
      value={latest ? kg(latest.trendKg) : METRIC_EMPTY}
      {...(latest ? { unit } : {})}
      {...(isShowingTrend && delta ? { delta } : {})}
      {...(caption ? { caption } : {})}
      {...(hasTrend
        ? {
            trailing: (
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
            ),
          }
        : {})}
      footer={
        <Button
          label={t('progress.weight.log')}
          leadingIcon="scale"
          variant={hasTrend ? 'secondary' : 'primary'}
          onPress={onLog}
        />
      }
    >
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
        // Few weigh-ins: two short lines, not a big drawing, so the card stays compact.
        <Stack direction="row" gap="md" align="center">
          <IconBadge icon="scale" tone="brand" />
          <Stack grow gap="xxs">
            <Text variant="bodyStrong">{t('play.weight.fewTitle')}</Text>
            <Text variant="label" tone="tertiary">
              {entries.length === 0 ? t('progress.weight.emptyBody') : t('play.weight.fewBody')}
            </Text>
          </Stack>
        </Stack>
      )}
    </ChartCard>
  );
}
