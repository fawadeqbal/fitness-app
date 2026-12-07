import {
  HEALTH_METRIC_SPEC,
  splitMinutes,
  type HealthDayValue,
  type HealthMetric,
  type HealthSeriesSummary,
  type HealthUnit,
  type HistoryRange,
} from '@fitness/core';
import type { Bar, TrendDeltaValue } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { now } from '@/lib/clock';
import { startOfLocalDay } from '@/lib/day';

/** Decimal places shown per unit: km and kg need one, counts and beats none. */
const DIGITS: Readonly<Record<HealthUnit, number>> = {
  count: 0,
  km: 1,
  kcal: 0,
  min: 0,
  kg: 1,
  percent: 0,
  bpm: 0,
  breathsPerMin: 0,
  mmHg: 0,
  litres: 1,
};

/** Which way is "better", so only a good change turns green. Others stay neutral. */
const GOOD_DIRECTION: Readonly<Partial<Record<HealthMetric, 'up' | 'down'>>> = {
  steps: 'up',
  distance: 'up',
  activeCalories: 'up',
  totalCalories: 'up',
  exercise: 'up',
  floors: 'up',
  sleep: 'up',
  hydration: 'up',
  restingHeartRate: 'down',
};

/** Units for metrics that count things; the metric's own name says what is counted. */
const COUNT_UNIT: Readonly<Partial<Record<HealthMetric, 'steps' | 'floors'>>> = {
  steps: 'steps',
  floors: 'floors',
};

const PERCENT = 100;
/** Month bars label every fifth day; 3-month (weekly) bars every fourth week. */
const MONTH_LABEL_EVERY = 5;
const QUARTER_LABEL_EVERY = 4;

/** Locale-aware numbers, units and changes for health metrics. Store metric, format here. */
export function useHealthFormat() {
  const { t, i18n } = useTranslation();
  const number = (value: number, digits: number) =>
    value.toLocaleString(i18n.language, {
      maximumFractionDigits: digits,
      minimumFractionDigits: digits,
    });

  const unitKey = (metric: HealthMetric) => {
    const unit = HEALTH_METRIC_SPEC[metric].unit;
    return unit === 'count' ? COUNT_UNIT[metric] : unit;
  };

  /** The number alone ("8,214", "7 h 32 min", "120/80"), or "–" when there is none. */
  const value = (metric: HealthMetric, amount: number | null, secondary: number | null = null) => {
    if (amount === null) return '–';
    if (metric === 'sleep') {
      const { hours, minutes } = splitMinutes(amount);
      return t('healthHistory.sleepValue', {
        hours: number(hours, 0),
        minutes: number(minutes, 0),
      });
    }
    if (metric === 'bloodPressure') {
      return t('healthHistory.pressureValue', {
        systolic: number(amount, 0),
        diastolic: secondary === null ? '–' : number(secondary, 0),
      });
    }
    return number(amount, DIGITS[HEALTH_METRIC_SPEC[metric].unit]);
  };

  /** Short unit after a number ("km", "bpm"); none for steps or sleep, which say it already. */
  const unit = (metric: HealthMetric): string | undefined => {
    const key = unitKey(metric);
    if (metric === 'sleep' || metric === 'steps' || key === undefined) return undefined;
    return t(`healthHistory.units.${key}`);
  };

  /** For screen readers: "5.2 kilometres", never "5.2 km". */
  const spoken = (metric: HealthMetric, amount: number | null, secondary: number | null = null) => {
    const shown = value(metric, amount, secondary);
    const key = unitKey(metric);
    if (amount === null || metric === 'sleep' || key === undefined) return shown;
    return `${shown} ${t(`healthHistory.spokenUnits.${key}`)}`;
  };

  /** The change against the period before, in words, green only when it is good. */
  const delta = (
    metric: HealthMetric,
    summary: HealthSeriesSummary,
    range: HistoryRange,
  ): TrendDeltaValue | undefined => {
    const { change, previousAverage } = summary;
    if (change === null || previousAverage === null || previousAverage === 0) return undefined;
    const previous = t(`healthHistory.previousNames.${range}`);
    const spec = HEALTH_METRIC_SPEC[metric];
    const isPercent = spec.reduce === 'sum';
    const digits = isPercent ? 0 : DIGITS[spec.unit];
    const shown = isPercent ? (change / previousAverage) * PERCENT : change;
    const rounded = Number(shown.toFixed(digits));
    if (rounded === 0) {
      return { direction: 'flat', label: t('healthHistory.delta.same', { previous }) };
    }
    const direction = rounded > 0 ? 'up' : 'down';
    const sign = rounded > 0 ? '+' : '−';
    const magnitude = number(Math.abs(rounded), digits);
    const label = isPercent
      ? t('healthHistory.delta.percent', { sign, value: magnitude, previous })
      : t('healthHistory.delta.absolute', {
          sign,
          value: metric === 'sleep' ? value('sleep', Math.abs(rounded)) : magnitude,
          unit: metric === 'sleep' ? '' : (unit(metric) ?? ''),
          previous,
        });
    return {
      direction,
      label: label.replace(/\s+/g, ' '),
      isGood: GOOD_DIRECTION[metric] === direction,
    };
  };

  const shortDay = (dayStart: number) =>
    new Date(dayStart).toLocaleDateString(i18n.language, { day: 'numeric', month: 'short' });
  const weekday = (dayStart: number) =>
    new Date(dayStart).toLocaleDateString(i18n.language, { weekday: 'short' });

  /**
   * When a range holds only one day of data, an "average" is just that day: name the day
   * ("today", "last night", "on 3 Dec") instead. Undefined when there are two days or more.
   */
  const singleDay = (metric: HealthMetric, summary: HealthSeriesSummary): string | undefined => {
    if (summary.daysWithData !== 1 || !summary.latest) return undefined;
    if (summary.latest.dayStart === startOfLocalDay(now())) {
      return t(
        metric === 'sleep'
          ? 'healthHistory.tiles.lastNightCaption'
          : 'healthHistory.tiles.todayCaption',
      );
    }
    return t('healthHistory.tiles.onDayCaption', { day: shortDay(summary.latest.dayStart) });
  };

  /** Bars for a range: weekdays for a week, sparse dates for longer ranges so labels never crowd. */
  const bars = (days: readonly HealthDayValue[], range: HistoryRange): Bar[] =>
    days.map((day, index) => {
      const fromEnd = days.length - 1 - index;
      const label =
        range === 'week'
          ? weekday(day.dayStart)
          : range === 'month'
            ? fromEnd % MONTH_LABEL_EVERY === 0
              ? new Date(day.dayStart).toLocaleDateString(i18n.language, { day: 'numeric' })
              : ''
            : fromEnd % QUARTER_LABEL_EVERY === 0
              ? shortDay(day.dayStart)
              : '';
      return { label, value: day.value ?? 0, isCurrent: fromEnd === 0 };
    });

  return { value, unit, spoken, delta, bars, shortDay, weekday, singleDay };
}

export type HealthFormat = ReturnType<typeof useHealthFormat>;
