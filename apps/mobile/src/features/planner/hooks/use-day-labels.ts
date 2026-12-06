import { addDays } from '@fitness/core';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { now } from '@/lib/clock';
import { localIsoDate } from '@/lib/day';

/** YYYY-MM-DD as a local date (not UTC midnight), for display. */
const localDate = (isoDate: string): Date => {
  const [year = 0, month = 1, day = 1] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
};

/** How the planner names days: "Today", "Tomorrow", "Tuesday 8 Dec", "Tue", "8". */
export function useDayLabels() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const today = localIsoDate(now());
  const format = useCallback(
    (day: string, options: Intl.DateTimeFormatOptions) =>
      localDate(day).toLocaleDateString(lang, options),
    [lang],
  );
  return useMemo(() => {
    const long = (day: string) => {
      if (day === today) return t('planAhead.today');
      if (day === addDays(today, 1)) return t('planAhead.tomorrow');
      return format(day, { weekday: 'long', day: 'numeric', month: 'short' });
    };
    return {
      today,
      long,
      /** Full date for screen readers, even for today ("Today, Sunday 6 December"). */
      spoken: (day: string) =>
        [
          day === today ? t('planAhead.today') : null,
          format(day, { weekday: 'long', day: 'numeric', month: 'long' }),
        ]
          .filter(Boolean)
          .join(', '),
      weekday: (day: string) => format(day, { weekday: 'short' }),
      date: (day: string) => format(day, { day: 'numeric' }),
      range: (from: string, to: string) =>
        t('planner.weekLabel', {
          from: format(from, { day: 'numeric', month: 'short' }),
          to: format(to, { day: 'numeric', month: 'short' }),
        }),
    };
  }, [format, t, today]);
}
