import { activeMinutes } from '../workout/daily-goals';
import { durationMin, findPersonalRecords, totalVolumeKg } from '../workout/session-summary';
import type { LoggedSet } from '../workout/types';
import { predictSessionXp, XP_SESSION_CAP } from '../workout/xp';

const set = (
  exerciseId: string,
  value: number,
  weightKg: number | null,
  kind: LoggedSet['kind'] = 'reps',
): LoggedSet => ({
  id: `${exerciseId}-${value}-${weightKg}`,
  sessionId: 's',
  exerciseId,
  setNumber: 1,
  value,
  kind,
  weightKg,
  completedAt: 0,
});

describe('session summary', () => {
  it('sums volume from weighted rep sets only', () => {
    expect(
      totalVolumeKg([
        set('squat', 10, 12),
        set('push-up', 8, null),
        set('plank', 30, null, 'timed'),
        set('row', 10, 10),
      ]),
    ).toBe(220);
  });

  it('rounds duration to minutes, at least 1', () => {
    expect(durationMin(0, 29 * 60_000 + 40_000)).toBe(30);
    expect(durationMin(0, 5_000)).toBe(1);
  });

  it('finds PRs only when an earlier best exists and is beaten', () => {
    const sets = [
      set('squat', 10, 14),
      set('squat', 8, 16),
      set('row', 10, 10),
      set('curl', 10, 8),
      set('plank', 30, null, 'timed'),
    ];
    expect(findPersonalRecords(sets, { squat: 15, row: 10 })).toEqual(['squat']);
  });

  it('predicts XP that favours showing up, capped', () => {
    expect(predictSessionXp(0)).toBe(0);
    expect(predictSessionXp(1)).toBe(55);
    expect(predictSessionXp(100)).toBe(XP_SESSION_CAP);
  });
});

describe('daily goals', () => {
  it('adds up active minutes, counting an open session up to now', () => {
    expect(
      activeMinutes(
        [
          { startedAt: 0, finishedAt: 20 * 60_000 },
          { startedAt: 0, finishedAt: null },
        ],
        10 * 60_000,
      ),
    ).toBe(30);
    expect(activeMinutes([], 0)).toBe(0);
  });
});
