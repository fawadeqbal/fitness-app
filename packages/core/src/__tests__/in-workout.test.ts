import { setTableRows, swapPlannedExercise } from '../workout/in-workout';
import { playerReducer, type PlayerState } from '../workout/player-machine';
import type { LoggedSet } from '../workout/types';
import { exercise, plan, planned } from './fixtures';

const set = (
  sessionId: string,
  setNumber: number,
  weightKg: number | null,
  value: number,
  completedAt: number,
  exerciseId = 'squat',
): LoggedSet => ({
  id: `${sessionId}-${setNumber}`,
  sessionId,
  exerciseId,
  setNumber,
  value,
  kind: 'reps',
  weightKg,
  completedAt,
});

describe('setTableRows', () => {
  const item = planned('squat', { sets: 4, target: 8, targetWeightKg: 60 });
  const earlier = [
    set('old', 1, 55, 8, 1),
    set('old', 2, 55, 8, 2),
    set('last', 1, 60, 8, 10),
    set('last', 2, 60, 7, 11),
    set('last', 1, 99, 1, 12, 'bench'),
  ];

  it('marks done, best, current and next, with last session alongside', () => {
    const today = [set('now', 1, 60, 8, 20), set('now', 2, 62.5, 8, 21)];
    const rows = setTableRows(item, 3, today, earlier);
    expect(rows.map((row) => row.state)).toEqual(['done', 'best', 'current', 'next']);
    expect(rows[0]?.previous).toEqual({ value: 8, weightKg: 60 });
    expect(rows[1]?.previous).toEqual({ value: 7, weightKg: 60 });
    expect(rows[2]?.previous).toBeNull();
    expect(rows[1]?.done).toEqual({ value: 8, weightKg: 62.5 });
  });

  it('never calls a first-ever attempt a personal best', () => {
    const rows = setTableRows(item, 2, [set('now', 1, 200, 8, 20)], []);
    expect(rows[0]?.state).toBe('done');
    expect(rows[0]?.previous).toBeNull();
  });
});

describe('swapPlannedExercise', () => {
  const workout = plan([planned('bench', { targetWeightKg: 40 }), planned('squat')]);

  it('swaps one exercise and keeps sets, reps and rest', () => {
    const swapped = swapPlannedExercise(workout, 0, {
      ...exercise('db-press'),
      equipment: 'dumbbells',
    });
    expect(swapped.items[0]?.exercise.id).toBe('db-press');
    expect(swapped.items[0]?.sets).toBe(workout.items[0]?.sets);
    expect(swapped.items[0]?.targetWeightKg).toBe(40);
    expect(swapped.items[1]).toBe(workout.items[1]);
  });

  it('drops the target weight for a bodyweight swap and refills the steppers', () => {
    const swapped = swapPlannedExercise(workout, 0, { ...exercise('push-up'), equipment: 'none' });
    expect(swapped.items[0]?.targetWeightKg).toBeNull();
    const working: PlayerState = {
      status: 'working',
      sessionId: 's',
      startedAt: 0,
      cursor: { exerciseIndex: 0, setNumber: 1 },
      draft: { value: 3, weightKg: 40 },
      logged: [],
    };
    const next = playerReducer(swapped, working, { type: 'RESET_DRAFT' });
    expect(next.status === 'working' && next.draft.weightKg).toBeNull();
    const resting: PlayerState = { ...working, status: 'resting', restEndsAt: 5 };
    const rested = playerReducer(swapped, resting, { type: 'RESET_DRAFT' });
    expect(rested.status === 'resting' && rested.draft.weightKg).toBeNull();
  });
});
