import { MS_PER_DAY } from '@fitness/core';

/** Local midnight of the day containing `at`. Time zones are an app concern, not a domain one. */
export const startOfLocalDay = (at: number): number => {
  const date = new Date(at);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};

/** Local midnights of the last `count` days, oldest first, ending with today. */
export const lastDayStarts = (count: number, at: number): number[] => {
  const today = startOfLocalDay(at);
  // Step back by calendar day (not 24 h) so daylight-saving changes cannot skip a day.
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(today);
    date.setDate(date.getDate() - (count - 1 - index));
    return date.getTime();
  });
};

/** getDay() is 0 for Sunday; weeks start on Monday. */
const MONDAY_OFFSET = 6;
const DAYS_IN_WEEK = 7;

/** Local Monday 00:00 of the week containing `at`. */
export const startOfLocalWeek = (at: number): number => {
  const date = new Date(startOfLocalDay(at));
  date.setDate(date.getDate() - ((date.getDay() + MONDAY_OFFSET) % DAYS_IN_WEEK));
  return date.getTime();
};

export const localHour = (at: number): number => new Date(at).getHours();

export const isSameLocalDay = (a: number, b: number): boolean =>
  startOfLocalDay(a) === startOfLocalDay(b);

export const daysAgo = (days: number, at: number): number =>
  startOfLocalDay(at - days * MS_PER_DAY);

/** Local midnights Monday to Sunday of the week containing `at`. */
export const weekDayStarts = (at: number): number[] => {
  const monday = startOfLocalWeek(at);
  return Array.from({ length: DAYS_IN_WEEK }, (_, index) => {
    const date = new Date(monday);
    date.setDate(date.getDate() + index);
    return date.getTime();
  });
};

/** Local midnights from the Monday `weeks - 1` weeks ago to this Sunday, oldest first. */
export const calendarDayStarts = (at: number, weeks: number): number[] => {
  const monday = new Date(startOfLocalWeek(at));
  monday.setDate(monday.getDate() - (weeks - 1) * DAYS_IN_WEEK);
  return Array.from({ length: weeks * DAYS_IN_WEEK }, (_, index) => {
    const date = new Date(monday);
    date.setDate(date.getDate() + index);
    return date.getTime();
  });
};

const pad = (value: number) => String(value).padStart(2, '0');

/** YYYY-MM-DD of the local day containing `at` (plans and check-ins are keyed by local day). */
export const localIsoDate = (at: number): string => {
  const date = new Date(at);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};
