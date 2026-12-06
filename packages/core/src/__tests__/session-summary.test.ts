import { activeMinutes, OPEN_SESSION_GRACE_MS } from '../workout/daily-goals';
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
  const MIN = 60_000;

  it('adds up finished sessions and a live one up to now', () => {
    const sets = [{ sessionId: 'live', completedAt: 8 * MIN }];
    expect(
      activeMinutes(
        [
          { id: 'done', startedAt: 0, finishedAt: 20 * MIN },
          { id: 'live', startedAt: 0, finishedAt: null },
        ],
        sets,
        10 * MIN,
      ),
    ).toBe(30);
    expect(activeMinutes([], [], 0)).toBe(0);
  });

  it('stops counting an unfinished workout once it goes quiet', () => {
    const sessions = [{ id: 'left', startedAt: 0, finishedAt: null }];
    const sets = [{ sessionId: 'left', completedAt: 12 * MIN }];
    const quietAt = 12 * MIN + OPEN_SESSION_GRACE_MS;
    expect(activeMinutes(sessions, sets, 3 * 60 * MIN)).toBe(quietAt / MIN);
  });

  it('ignores an unfinished workout with no sets once it goes quiet', () => {
    const sessions = [{ id: 'empty', startedAt: 0, finishedAt: null }];
    expect(activeMinutes(sessions, [], 2 * 60 * MIN)).toBe(0);
  });
});
