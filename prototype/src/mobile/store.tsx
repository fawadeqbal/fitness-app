import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { COACH_START, type CoachMsg } from '../data/coach';
import { START_MEALS, type Meal } from '../data/nutrition';
import { START_QUESTS } from '../data/rewards';

export type Tab = 'today' | 'train' | 'eat' | 'progress' | 'coach';

/** Screens pushed over the tabs (a stack, like a native navigator). */
export type Route =
  | { name: 'exercise'; id: string }
  | { name: 'player'; starter?: boolean }
  | { name: 'finish' }
  | { name: 'profile' }
  | { name: 'logMeal' }
  | { name: 'workout' };

export interface AppState {
  stage: 'onboarding' | 'app';
  tab: Tab;
  stack: Route[];
  name: string;
  goal: string;
  waterMl: number;
  meals: Meal[];
  workoutDone: boolean;
  /** Workouts done this week (weekly streak with mercy: 3 of 4 planned days). */
  weekDone: number;
  xp: number;
  level: number;
  streakWeeks: number;
  freezes: number;
  quests: typeof START_QUESTS;
  coach: CoachMsg[];
  mood: number | null;
  movedToTomorrow: boolean;
  isPro: boolean;
  ramadan: boolean;
  trainView: 'body' | 'programs' | 'library';
  /** Which 3D body plays the exercise guides (one body for every move). */
  bodyModel: 'free' | 'pro';
}

export const INITIAL: AppState = {
  stage: 'onboarding',
  tab: 'today',
  stack: [],
  name: 'Ali',
  goal: 'Build muscle',
  waterMl: 1250,
  meals: START_MEALS,
  workoutDone: false,
  weekDone: 2,
  xp: 340,
  level: 4,
  streakWeeks: 3,
  freezes: 1,
  quests: START_QUESTS,
  coach: COACH_START,
  mood: null,
  movedToTomorrow: false,
  isPro: false,
  ramadan: false,
  trainView: 'body',
  bodyModel: 'free',
};

type Patch = Partial<AppState> | ((s: AppState) => Partial<AppState>);

interface Store {
  s: AppState;
  set: (p: Patch) => void;
  push: (r: Route) => void;
  pop: () => void;
  goTab: (t: Tab) => void;
  /** Jump straight to a demo state (used by the "Try a flow" list). */
  jump: (p: Partial<AppState>) => void;
}

const Ctx = createContext<Store | null>(null);

export function AppStoreProvider({ children, initial }: { children: ReactNode; initial?: Partial<AppState> }) {
  const [s, setS] = useState<AppState>({ ...INITIAL, ...initial });
  const set = useCallback((p: Patch) => setS((prev) => ({ ...prev, ...(typeof p === 'function' ? p(prev) : p) })), []);
  const store = useMemo<Store>(
    () => ({
      s,
      set,
      push: (r) => set((prev) => ({ stack: [...prev.stack, r] })),
      pop: () => set((prev) => ({ stack: prev.stack.slice(0, -1) })),
      goTab: (tab) => set({ tab, stack: [] }),
      jump: (p) => setS({ ...INITIAL, stage: 'app', ...p }),
    }),
    [s, set],
  );
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useApp(): Store {
  const store = useContext(Ctx);
  if (!store) throw new Error('useApp outside AppStoreProvider');
  return store;
}

/** XP needed to reach the next level. */
export const xpNeeded = (level: number) => 200 + (level - 1) * 75;

/** Add XP and roll over levels. Returns the patch. */
export function addXp(s: AppState, amount: number): Pick<AppState, 'xp' | 'level'> {
  let xp = s.xp + amount;
  let level = s.level;
  while (xp >= xpNeeded(level)) {
    xp -= xpNeeded(level);
    level += 1;
  }
  return { xp, level };
}
