import type { LoggedSet, WorkoutPlan } from '@fitness/core';
import { fireEvent, screen } from '@testing-library/react-native';

import { FULL_BODY_B } from '@/features/plan';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import { WorkoutPlayer } from '../components/workout-player';
import { useActiveWorkoutStore } from '../store/active-workout-store';

let mockIdCounter = 100;
jest.mock('@/lib/ids', () => ({
  newId: () => require('@/test-utils/test-ids').testUuid((mockIdCounter += 1)),
}));
const MOCK_NOW_MS = Date.parse('2026-12-03T06:00:00.000Z');
const DAY_MS = 86_400_000;
jest.mock('@/lib/clock', () => ({ MS_PER_SEC: 1000, now: () => MOCK_NOW_MS }));
jest.mock('@/lib/haptics', () => ({ haptics: { setLogged: jest.fn(), tap: jest.fn() } }));
jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn() }) }));
jest.mock('@/lib/keep-awake', () => ({ useKeepScreenAwake: jest.fn() }));

const [squat] = FULL_BODY_B.items;
if (!squat) throw new Error('FULL_BODY_B fixture changed');
const plan: WorkoutPlan = { ...FULL_BODY_B, items: [{ ...squat, sets: 2 }] };

const earlierSet = (setNumber: number, value: number): LoggedSet => ({
  id: testUuid(setNumber),
  sessionId: testUuid(50),
  exerciseId: squat.exercise.id,
  setNumber,
  value,
  kind: 'reps',
  weightKg: 12,
  completedAt: MOCK_NOW_MS - DAY_MS + setNumber,
});

async function startWith(earlier: readonly LoggedSet[]) {
  const repositories = createTestRepositories();
  if (earlier.length > 0) {
    await repositories.workoutLog.saveSession({
      id: testUuid(50),
      planId: plan.id,
      startedAt: MOCK_NOW_MS - DAY_MS,
      finishedAt: MOCK_NOW_MS - DAY_MS + 1,
    });
  }
  for (const set of earlier) await repositories.workoutLog.saveSet(set);
  await renderWithApp(
    <WorkoutPlayer plan={plan} onExit={jest.fn()} onHide={jest.fn()} onFinished={jest.fn()} />,
    repositories,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Start' }));
}

beforeEach(() => useActiveWorkoutStore.getState().clear());

describe('progressive overload in the player', () => {
  it('suggests more weight after a clean session and applies it in one tap', async () => {
    await startWith([earlierSet(1, 10), earlierSet(2, 11)]);
    expect(await screen.findByText("Today's target")).toBeOnTheScreen();
    expect(
      screen.getByText('You hit every set last time. Try 14.5 kg × 10 today.'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Last time: 2 × 10 at 12 kg')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Use this target' }));
    expect(screen.getByLabelText('Weight: 14.5 kg')).toBeOnTheScreen();
    expect(screen.getByText('On the steppers')).toBeOnTheScreen();
  });

  it('asks to repeat the weight after a missed set', async () => {
    await startWith([earlierSet(1, 10), earlierSet(2, 7)]);
    expect(
      await screen.findByText('Nearly there. Stay at 12 kg and aim for 10 reps on every set.'),
    ).toBeOnTheScreen();
    expect(screen.getByText('On the steppers')).toBeOnTheScreen();
  });

  it('shows no target the first time an exercise is done', async () => {
    await startWith([]);
    expect(screen.getByText('Set 1 of 2')).toBeOnTheScreen();
    expect(screen.queryByText("Today's target")).toBeNull();
  });
});
