import type { WorkoutPlan } from '@fitness/core';
import { fireEvent, screen, within } from '@testing-library/react-native';

import { FULL_BODY_B } from '@/features/plan';
import { renderWithApp } from '@/test-utils/render';

import { WorkoutPlayer } from '../components/workout-player';
import { useActiveWorkoutStore } from '../store/active-workout-store';

let mockIdCounter = 0;
jest.mock('@/lib/ids', () => ({
  newId: () => require('@/test-utils/test-ids').testUuid((mockIdCounter += 1)),
}));
let mockNowMs = 0;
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
  const onHide = jest.fn();
  await renderWithApp(
    <WorkoutPlayer plan={plan} onExit={jest.fn()} onHide={onHide} onFinished={jest.fn()} />,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Start' }));
  return { onHide };
}

beforeEach(() => {
  useActiveWorkoutStore.getState().clear();
  mockIdCounter = 0;
  mockNowMs = Date.parse('2026-12-03T06:00:00.000Z');
});

describe('this hurts', () => {
  it('stops the move, warns about red flags, and skips it with undo', async () => {
    await startWorkout();
    await fireEvent.press(screen.getByRole('button', { name: 'This hurts' }));
    const sheet = screen.getByTestId('pain-sheet');
    expect(within(sheet).getByText(/Stop now and get medical help/)).toBeOnTheScreen();

    await fireEvent.press(within(sheet).getByRole('button', { name: 'Legs' }));
    expect(within(sheet).getByText(/Skip it today and let it rest/)).toBeOnTheScreen();

    await fireEvent.press(within(sheet).getByRole('button', { name: 'Skip this exercise' }));
    expect(screen.getByRole('header', { name: 'Push-up' })).toBeOnTheScreen();
    expect(screen.getByText('Skipped Goblet squat')).toBeOnTheScreen();
    expect(screen.getByText('Exercise 1 of 1')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByRole('header', { name: 'Goblet squat' })).toBeOnTheScreen();
  });

  it('offers ending the workout instead of a skip on the last exercise', async () => {
    await startWorkout();
    await fireEvent.press(screen.getByRole('button', { name: 'This hurts' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Skip this exercise' }));
    await fireEvent.press(screen.getByRole('button', { name: 'This hurts' }));
    const sheet = screen.getByTestId('pain-sheet');
    expect(within(sheet).queryByRole('button', { name: 'Skip this exercise' })).toBeNull();
    await fireEvent.press(within(sheet).getByRole('button', { name: 'End the workout' }));
    expect(screen.getByText('End this workout?')).toBeOnTheScreen();
  });
});
