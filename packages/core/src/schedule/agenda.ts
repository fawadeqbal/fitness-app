import { planDay } from '../checkin/plan-ahead';
import type { PlannedDay } from '../checkin/plan-ahead';
import type { DailyCheckIn } from '../checkin/check-in';
import type { LibraryExercise } from '../library/exercises';
import { addDays, programWeekOf, weekdayOf, type PlanOptions } from '../onboarding/plan-generator';
import type { TrainingProfile } from '../onboarding/profile';
import type { WorkoutPlan } from '../workout/types';
import { customWorkoutPlan, entriesOn, type PlannedEntry } from './planned-entry';

export const DAYS_PER_WEEK = 7;

/** Something the person added, with its playable plan when it is a workout with moves. */
export interface AgendaEntry {
  readonly entry: PlannedEntry;
  readonly plan: WorkoutPlan | null;
}

/** One day on the weekly calendar: the generated workout (if any) plus what the person added. */
export interface AgendaDay extends PlannedDay {
  readonly entries: readonly AgendaEntry[];
}

/** The Monday of the week holding `isoDate` (weeks start on Monday across the app). */
export const weekStartOf = (isoDate: string): string => addDays(isoDate, -weekdayOf(isoDate));

/** The seven dates of the week starting `weekStart`. */
export const weekDates = (weekStart: string): string[] =>
  Array.from({ length: DAYS_PER_WEEK }, (_, offset) => addDays(weekStart, offset));

interface AgendaInput {
  /** null before onboarding: the calendar still holds what the person adds. */
  readonly profile: TrainingProfile | null;
  readonly catalogue: readonly LibraryExercise[];
  readonly checkIns: readonly DailyCheckIn[];
  readonly entries: readonly PlannedEntry[];
  readonly options: PlanOptions;
}

/** Each listed day: where, the generated workout (unless removed or moved) and the extras. Pure. */
export const agenda = (input: AgendaInput, days: readonly string[]): AgendaDay[] =>
  days.map((day) => {
    const { profile, catalogue } = input;
    const entries = entriesOn(input.entries, day).map((entry) => ({
      entry,
      plan:
        entry.kind === 'workout'
          ? customWorkoutPlan(entry, catalogue, profile ? programWeekOf(profile, day) : undefined)
          : null,
    }));
    if (!profile) {
      return { day, spot: 'gym', isSpotChosen: false, isMoved: false, plan: null, entries };
    }
    return { ...planDay({ ...input, profile }, day), entries };
  });

/** Nothing at all planned: no generated workout and nothing added. */
export const isFreeDay = (day: AgendaDay): boolean => day.plan === null && day.entries.length === 0;
