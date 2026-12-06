import type { WorkoutPlan } from '@fitness/core';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { FULL_BODY_B } from '@/features/plan';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import { WorkoutPlayer } from '../components/workout-player';
import { useActiveWorkoutStore } from '../store/active-workout-store';

let mockIdCounter = 0;
jest.mock('@/lib/ids', () => ({
  newId: () => require('@/test-utils/test-ids').testUuid((mockIdCounter += 1)),
}));
// The app reads time only through lib/clock, so tests move time by hand (fake timers stall React 19's scheduler between tests).
let mockNowMs = 0;
/** The rest countdown ticks once a second in real time. */
const TICK_WAIT_MS = 2500;
jest.mock('@/lib/clock', () => ({ MS_PER_SEC: 1000, now: () => mockNowMs }));
jest.mock('@/lib/haptics', () => ({ haptics: { setLogged: jest.fn(), tap: jest.fn() } }));
const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: jest.fn() }) }));
jest.mock('@/lib/keep-awake', () => ({ useKeepScreenAwake: jest.fn() }));

const [squat, pushUp] = FULL_BODY_B.items;
if (!squat || !pushUp) throw new Error('FULL_BODY_B fixture changed');
const plan: WorkoutPlan = {
  ...FULL_BODY_B,
  items: [
    { ...squat, sets: 2, restSec: 30 },
    { ...pushUp, sets: 1 },
  ],
};

async function startWorkout() {
  const repositories = createTestRepositories();
  const onFinished = jest.fn();
  const onExit = jest.fn();
  await renderWithApp(
    <WorkoutPlayer plan={plan} onExit={onExit} onHide={jest.fn()} onFinished={onFinished} />,
    repositories,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Start' }));
  return { repositories, onFinished, onExit };
}

beforeEach(() => {
  useActiveWorkoutStore.getState().clear();
  mockIdCounter = 0;
  mockNowMs = Date.parse('2026-12-03T06:00:00.000Z');
});

describe('workout player', () => {
  it('walks through set, rest and finish, saving every set offline', async () => {
    const { repositories, onFinished } = await startWorkout();
    expect(screen.getByRole('header', { name: 'Goblet squat' })).toBeOnTheScreen();
    expect(screen.getByText('Set 1 of 2')).toBeOnTheScreen();
    expect(screen.getByText('Exercise 1 of 2')).toBeOnTheScreen();
    expect(screen.getByLabelText('Set 1 of 2. Done: none yet')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'How to do it' }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/exercise/[exerciseId]',
      params: { exerciseId: squat.exercise.id },
    });

    await fireEvent.press(screen.getByRole('button', { name: 'More Weight' }));
    expect(screen.getByLabelText('Weight: 14.5 kg')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Log set' }));

    expect(screen.getByText('Rest')).toBeOnTheScreen();
    expect(screen.getByRole('image', { name: '30 seconds of rest left' })).toBeOnTheScreen();
    expect(screen.getByText('0:30')).toBeOnTheScreen();
    expect(screen.getByText('Up next')).toBeOnTheScreen();
    expect(screen.queryByTestId('exercise-done')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: '+15 s' }));
    expect(screen.getByRole('image', { name: '45 seconds of rest left' })).toBeOnTheScreen();
    mockNowMs += 10_000;
    expect(
      await screen.findByRole(
        'image',
        { name: '35 seconds of rest left' },
        { timeout: TICK_WAIT_MS },
      ),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Skip rest' }));

    expect(screen.getByText('Set 2 of 2')).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Set 2 of 2\. Done: 14\.5 × \d+$/)).toBeOnTheScreen();
    expect(screen.getByLabelText('Weight: 14.5 kg')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Log set' }));
    expect(screen.getByRole('header', { name: 'Exercise complete' })).toBeOnTheScreen();
    expect(screen.getByText('Exercise 2 of 2')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Skip rest' }));

    expect(screen.getByRole('header', { name: 'Push-up' })).toBeOnTheScreen();
    expect(screen.queryByText('Weight')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Log last set and finish' }));

    expect(onFinished).toHaveBeenCalledWith(testUuid(1));
    await waitFor(async () => {
      const saved = await repositories.workoutLog.getSession(testUuid(1));
      expect(saved?.sets).toHaveLength(3);
      expect(saved?.session.finishedAt).not.toBeNull();
    });
  });

  it('rest ends by itself when the timer runs out', async () => {
    await startWorkout();
    await fireEvent.press(screen.getByRole('button', { name: 'Log set' }));
    mockNowMs += 31_000;
    expect(await screen.findByText('Set 2 of 2', {}, { timeout: TICK_WAIT_MS })).toBeOnTheScreen();
  });

  it('offers Undo after a set and restores it', async () => {
    const { repositories } = await startWorkout();
    await fireEvent.press(screen.getByRole('button', { name: 'Less Reps' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Log set' }));
    expect(screen.getByText('Set saved')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));

    expect(screen.getByText('Set 1 of 2')).toBeOnTheScreen();
    expect(screen.getByLabelText('Reps: 9')).toBeOnTheScreen();
    await waitFor(async () => {
      expect((await repositories.workoutLog.getSession(testUuid(1)))?.sets).toHaveLength(0);
    });
  });

  it('asks before ending, keeps going, or saves and ends', async () => {
    const { onFinished, onExit } = await startWorkout();
    await fireEvent.press(screen.getByRole('button', { name: 'End workout' }));
    expect(
      screen.getByText("No sets yet. That's okay, you can start again any time today."),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Keep going' }));

    await fireEvent.press(screen.getByRole('button', { name: 'Log set' }));
    await fireEvent.press(screen.getByRole('button', { name: 'End workout' }));
    expect(
      screen.getByText("You've done 1 set. We'll save it, and it counts toward your week."),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Save and end' }));
    expect(onFinished).toHaveBeenCalled();
    expect(onExit).not.toHaveBeenCalled();
  });

  it('exits straight away before starting, or ends without sets', async () => {
    const onExit = jest.fn();
    await renderWithApp(
      <WorkoutPlayer plan={plan} onExit={onExit} onHide={jest.fn()} onFinished={jest.fn()} />,
    );
    expect(screen.getByRole('header', { name: 'Full body B' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'End workout' }));
    expect(onExit).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByRole('button', { name: 'Start' }));
    await fireEvent.press(screen.getByRole('button', { name: 'End workout' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Save and end' }));
    expect(onExit).toHaveBeenCalledTimes(2);
  });
});
