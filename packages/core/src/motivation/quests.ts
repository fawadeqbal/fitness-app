import { XP_PER_CHECK_IN_DAY, XP_PER_MEAL_DAY, XP_PER_WATER_GOAL_DAY } from '../progress/levels';

export type QuestId = 'checkIn' | 'workout' | 'meals' | 'water';

export interface Quest {
  readonly id: QuestId;
  readonly isDone: boolean;
  /** The XP the activity itself earns (quests add no XP of their own). */
  readonly xp: number;
}

export interface QuestInputs {
  readonly hasCheckedIn: boolean;
  /** null on a rest day: no workout quest. */
  readonly workout: { readonly isDone: boolean; readonly xp: number } | null;
  readonly mealsLogged: number;
  readonly waterMl: number;
  readonly waterGoalMl: number;
}

export const MEALS_FOR_QUEST = 2;

/**
 * Today's small wins, derived from what the person already logged. Each one points at an
 * action that really earns XP, so the numbers on the card match the level bar.
 */
export const dailyQuests = (inputs: QuestInputs): Quest[] => {
  const quests: Quest[] = [{ id: 'checkIn', isDone: inputs.hasCheckedIn, xp: XP_PER_CHECK_IN_DAY }];
  if (inputs.workout) {
    quests.push({ id: 'workout', isDone: inputs.workout.isDone, xp: inputs.workout.xp });
  }
  quests.push(
    { id: 'meals', isDone: inputs.mealsLogged >= MEALS_FOR_QUEST, xp: XP_PER_MEAL_DAY },
    { id: 'water', isDone: inputs.waterMl >= inputs.waterGoalMl, xp: XP_PER_WATER_GOAL_DAY },
  );
  return quests;
};

export type TipId = 'streak' | 'water' | 'protein' | 'firstMeal' | 'rest' | 'consistency';

export interface TipInputs {
  readonly streakWeeks: number;
  readonly localHour: number;
  readonly waterMl: number;
  readonly waterGoalMl: number;
  readonly mealsLogged: number;
  readonly proteinG: number;
  readonly proteinGoalG: number;
  readonly isRestDay: boolean;
}

const AFTERNOON_HOUR = 14;
const EVENING_HOUR = 18;
const HALF = 0.5;
const MOST = 0.8;

/** One kind, specific nudge for the Today screen, picked from the day so far. */
export const dailyTip = (inputs: TipInputs): TipId => {
  if (inputs.localHour >= AFTERNOON_HOUR && inputs.waterMl < inputs.waterGoalMl * HALF) {
    return 'water';
  }
  if (inputs.mealsLogged === 0) return 'firstMeal';
  if (inputs.localHour >= EVENING_HOUR && inputs.proteinG < inputs.proteinGoalG * MOST) {
    return 'protein';
  }
  if (inputs.isRestDay) return 'rest';
  return inputs.streakWeeks > 0 ? 'streak' : 'consistency';
};
