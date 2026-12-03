export const MS_PER_DAY = 86_400_000;

export interface DayTotal {
  /** Start of the day in epoch ms (local midnight, computed by the caller). */
  readonly dayStart: number;
  readonly total: number;
}

/**
 * Sums values into days. The caller passes day starts (local midnight), because time zones are
 * an app concern; each day runs from its start for 24 hours.
 */
export const totalsByDay = (
  items: readonly { at: number; value: number }[],
  dayStarts: readonly number[],
): DayTotal[] =>
  dayStarts.map((dayStart) => ({
    dayStart,
    total: items
      .filter((item) => item.at >= dayStart && item.at < dayStart + MS_PER_DAY)
      .reduce((sum, item) => sum + item.value, 0),
  }));

/** Number of distinct days (from the given day starts) that reached `goal`. */
export const daysMeetingGoal = (totals: readonly DayTotal[], goal: number): number =>
  totals.filter((day) => day.total >= goal).length;
