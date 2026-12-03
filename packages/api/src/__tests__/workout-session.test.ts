import {
  parseWorkoutSessionRow,
  toWorkoutSessionRow,
  type WorkoutSession,
} from '../workout-session';

const session: WorkoutSession = {
  id: '7a2d4c6e-8f0a-4b1c-9d3e-5f7a9b1c3d5e',
  planId: 'beginner-full-body-w2d3',
  startedAt: Date.parse('2026-12-03T06:00:00.000Z'),
  finishedAt: null,
};

describe('workout session row', () => {
  it('round-trips open and finished sessions', () => {
    expect(parseWorkoutSessionRow(toWorkoutSessionRow(session))).toEqual(session);
    const finished = { ...session, finishedAt: Date.parse('2026-12-03T06:30:00.000Z') };
    expect(parseWorkoutSessionRow(toWorkoutSessionRow(finished))).toEqual(finished);
  });

  it('rejects an empty plan id', () => {
    expect(() =>
      parseWorkoutSessionRow({ ...toWorkoutSessionRow(session), plan_id: '' }),
    ).toThrow();
  });
});
