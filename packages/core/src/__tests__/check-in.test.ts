import {
  adaptPlanForMood,
  readinessBand,
  readinessScore,
  scheduledPlanDate,
  type DailyCheckIn,
} from '../checkin/check-in';
import { dailyQuests, dailyTip } from '../motivation/quests';
import { estimateTotalXp } from '../progress/levels';
import { recentStreakWeeks } from '../workout/streak';
import { plan, planned } from './fixtures';

const checkIn = (day: string, overrides: Partial<DailyCheckIn> = {}): DailyCheckIn => ({
  id: day,
  day,
  mood: null,
  movedWorkout: false,
  place: null,
  isPlanOff: false,
  ...overrides,
});

// Mon, Wed, Fri. 2026-12-02 is a Wednesday.
const DAYS = [0, 2, 4] as const;

describe('moving a workout to tomorrow', () => {
  it('shows the planned day normally and rests otherwise', () => {
    expect(scheduledPlanDate(DAYS, [], '2026-12-02')).toBe('2026-12-02');
    expect(scheduledPlanDate(DAYS, [], '2026-12-03')).toBeNull();
  });
  it('turns today into a rest day and hands the workout to tomorrow', () => {
    const moved = [checkIn('2026-12-02', { movedWorkout: true })];
    expect(scheduledPlanDate(DAYS, moved, '2026-12-02')).toBeNull();
    expect(scheduledPlanDate(DAYS, moved, '2026-12-03')).toBe('2026-12-02');
  });
  it('shows no generated workout on a day the person took it off', () => {
    expect(
      scheduledPlanDate(DAYS, [checkIn('2026-12-02', { isPlanOff: true })], '2026-12-02'),
    ).toBe(null);
    const movedThenOff = [
      checkIn('2026-12-02', { movedWorkout: true }),
      checkIn('2026-12-03', { isPlanOff: true }),
    ];
    expect(scheduledPlanDate(DAYS, movedThenOff, '2026-12-03')).toBeNull();
  });
});

describe('mood adapts the plan', () => {
  const base = plan([planned('a'), planned('b'), planned('c'), planned('d')]);
  it('keeps the plan when the person feels okay or better', () => {
    expect(adaptPlanForMood(base, 2)).toBe(base);
    expect(adaptPlanForMood(base, null)).toBe(base);
  });
  it('lightens the load by 10% on a low day', () => {
    expect(adaptPlanForMood(base, 1).items[0]?.targetWeightKg).toBe(11);
    expect(adaptPlanForMood(base, 1).items).toHaveLength(4);
  });
  it('makes a short, easy session on a rough day', () => {
    const easy = adaptPlanForMood(base, 0);
    expect(easy.items).toHaveLength(3);
    expect(easy.items.every((item) => item.sets <= 2)).toBe(true);
    expect(easy.estimatedMinutes).toBeLessThan(base.estimatedMinutes);
  });
});

describe('readiness', () => {
  it('drops with low mood and recent hard days, within bounds', () => {
    expect(readinessScore(4, 0)).toBe(90);
    expect(readinessScore(2, 2)).toBe(59);
    expect(readinessScore(0, 5)).toBe(15);
    expect(readinessBand(80)).toBe('ready');
    expect(readinessBand(50)).toBe('steady');
    expect(readinessBand(20)).toBe('easy');
  });
});

describe('daily quests and tips', () => {
  it('derives quests from the day, with no workout quest on a rest day', () => {
    const quests = dailyQuests({
      hasCheckedIn: true,
      workout: null,
      mealsLogged: 2,
      waterMl: 1000,
      waterGoalMl: 2500,
    });
    expect(quests.map((q) => [q.id, q.isDone])).toEqual([
      ['checkIn', true],
      ['meals', true],
      ['water', false],
    ]);
  });
  it('picks a timely tip', () => {
    const base = {
      streakWeeks: 2,
      localHour: 9,
      waterMl: 0,
      waterGoalMl: 2500,
      mealsLogged: 1,
      proteinG: 10,
      proteinGoalG: 120,
      isRestDay: false,
    };
    expect(dailyTip(base)).toBe('streak');
    expect(dailyTip({ ...base, localHour: 15 })).toBe('water');
    expect(dailyTip({ ...base, mealsLogged: 0 })).toBe('firstMeal');
    expect(dailyTip({ ...base, localHour: 19, waterMl: 2500 })).toBe('protein');
    expect(dailyTip({ ...base, isRestDay: true })).toBe('rest');
    expect(dailyTip({ ...base, streakWeeks: 0 })).toBe('consistency');
  });
  it('counts check-ins towards XP', () => {
    const base = { sessionSetCounts: [], daysWithMeals: 0, waterGoalDays: 0 };
    expect(estimateTotalXp({ ...base, checkInDays: 3 })).toBe(30);
    expect(estimateTotalXp(base)).toBe(0);
  });
});

describe('recent streak weeks', () => {
  const at = (iso: string) => Date.parse(`${iso}T10:00:00Z`);
  it('lists the last weeks oldest first with kept flags', () => {
    const weeks = recentStreakWeeks(
      ['2026-11-23', '2026-11-25', '2026-11-27', '2026-12-01'].map(at),
      3,
      at('2026-12-03'),
      2,
    );
    expect(weeks.map((w) => [w.sessions, w.isKept])).toEqual([
      [3, true],
      [1, false],
    ]);
  });
});

describe('avatar stages', () => {
  it('evolves at levels 5, 10 and 20', async () => {
    const { avatarStage } = await import('../progress/levels');
    expect(avatarStage(1)).toEqual({ stage: 'starter', next: { stage: 'mover', fromLevel: 5 } });
    expect(avatarStage(12).stage).toBe('athlete');
    expect(avatarStage(25)).toEqual({ stage: 'legend', next: null });
  });
});
