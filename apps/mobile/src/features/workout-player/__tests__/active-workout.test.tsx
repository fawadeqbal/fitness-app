import type { WorkoutPlan } from '@fitness/core';
import { fireEvent, screen, within } from '@testing-library/react-native';

import { FULL_BODY_B } from '@/features/plan';
import { renderWithApp } from '@/test-utils/render';

import { ActiveWorkoutDock } from '../components/active-workout-dock';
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

describe('active workout', () => {
  it('shows every set of the exercise, done and now, beside last time', async () => {
    await startWorkout();
    await fireEvent.press(screen.getByRole('button', { name: 'Log set' }));
    await fireEvent.press(screen.getByRole('button', { name: 'All sets' }));
    const sheet = screen.getByTestId('sets-sheet');
    expect(within(sheet).getByText('Sets')).toBeOnTheScreen();
    expect(within(sheet).getByTestId('set-row-done')).toBeOnTheScreen();
    expect(within(sheet).getByTestId('set-row-current')).toBeOnTheScreen();
    expect(within(sheet).getAllByLabelText(/Last time —$/)).toHaveLength(2);
  });

  it('swaps the exercise for today only, with undo', async () => {
    await startWorkout();
    await fireEvent.press(screen.getByRole('button', { name: 'Swap' }));
    const sheet = screen.getByTestId('swap-sheet');
    const [first] = within(sheet)
      .getAllByRole('button')
      .filter((button) => {
        const name = button.props.accessibilityLabel as string | undefined;
        return name !== undefined && name !== 'Close';
      });
    if (!first) throw new Error('expected a swap');
    await fireEvent.press(first);
    expect(screen.getByText(/^Swapped to /)).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: 'Goblet squat' })).toBeNull();
    expect(plan.items[0]?.exercise.id).toBe(squat.exercise.id);

    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByRole('header', { name: 'Goblet squat' })).toBeOnTheScreen();
  });

  it('keeps the workout when you hide the player, and the dock brings you back', async () => {
    const { onHide } = await startWorkout();
    await fireEvent.press(screen.getByRole('button', { name: 'Log set' }));
    await fireEvent.press(
      screen.getByRole('button', { name: 'Hide player, keep the workout going' }),
    );
    expect(onHide).toHaveBeenCalled();

    await renderWithApp(<ActiveWorkoutDock />);
    const dock = screen.getByTestId('mini-player');
    expect(dock).toHaveAccessibleName('Back to workout. Goblet squat · Set 2 of 2. Rest 0:30');
    await fireEvent.press(dock);
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/workout/[planId]',
      params: { planId: plan.id },
    });
  });

  it('shows no dock when no workout is running', async () => {
    await renderWithApp(<ActiveWorkoutDock />);
    expect(screen.queryByTestId('mini-player')).toBeNull();
  });
});
