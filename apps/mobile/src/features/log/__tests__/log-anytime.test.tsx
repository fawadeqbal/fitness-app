import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import { LogExerciseScreen } from '../screens/log-exercise-screen';
import { LogPickerScreen } from '../screens/log-picker-screen';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: jest.fn() }) }));
jest.mock('@/lib/ids', () => ({ newId: () => globalThis.crypto.randomUUID() }));

beforeEach(() => mockPush.mockClear());

const DAY_MS = 86_400_000;

describe('Log any exercise', () => {
  it('logs sets of a move outside any plan, with undo and remove', async () => {
    const repositories = createTestRepositories();
    await renderWithApp(<LogExerciseScreen exerciseId="goblet-squat" />, repositories);
    await fireEvent.press(await screen.findByRole('button', { name: 'More Reps' }));
    await fireEvent.press(screen.getByRole('button', { name: 'More Weight' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Log set 1' }));
    expect(await screen.findByText('Set 1: 11 reps at 2.5 kg')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Log set 2' }));
    expect(await screen.findByText('Set 2: 11 reps at 2.5 kg')).toBeOnTheScreen();

    const [session] = await repositories.workoutLog.listSessionsSince(0);
    expect(session?.planId).toBe('log-goblet-squat');
    expect(session?.finishedAt).not.toBeNull();
    expect(await repositories.workoutLog.listSetsSince(0)).toHaveLength(2);

    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(screen.queryByText('Set 2: 11 reps at 2.5 kg')).toBeNull());
    await fireEvent.press(screen.getByRole('button', { name: 'Remove set 1' }));
    await waitFor(async () =>
      expect(await repositories.workoutLog.listSetsSince(0)).toHaveLength(0),
    );
  });

  it('logs yesterday and starts from the last set of the move', async () => {
    const repositories = createTestRepositories();
    await renderWithApp(<LogExerciseScreen exerciseId="push-up" />, repositories);
    await fireEvent.press(await screen.findByRole('radio', { name: 'Yesterday' }));
    expect(screen.queryByText('Weight')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Log set 1' }));
    await waitFor(async () =>
      expect(await repositories.workoutLog.listSetsSince(0)).toHaveLength(1),
    );
    const [set] = await repositories.workoutLog.listSetsSince(0);
    expect(set?.weightKg).toBeNull();
    expect(Date.now() - (set?.completedAt ?? 0)).toBeGreaterThanOrEqual(DAY_MS);
  });

  it('picks a move or logs an activity done just now', async () => {
    const repositories = createTestRepositories();
    await renderWithApp(<LogPickerScreen />, repositories);
    await fireEvent.changeText(await screen.findByLabelText('Search moves'), 'push');
    await fireEvent.press(await screen.findByRole('button', { name: /^Push-up/ }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/log/[exerciseId]',
      params: { exerciseId: 'push-up' },
    });

    await fireEvent.press(screen.getByRole('button', { name: 'Walk' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Log it' }));
    expect(await screen.findByText('Walk logged')).toBeOnTheScreen();
    const [walk] = await repositories.plannedEntries.list();
    expect(walk).toMatchObject({ kind: 'activity', activity: 'walk', durationMin: 30 });
    expect(walk?.kind === 'activity' && walk.doneAt).not.toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(async () => expect(await repositories.plannedEntries.list()).toHaveLength(0));
  });

  it('says no move matches', async () => {
    await renderWithApp(<LogPickerScreen />);
    await fireEvent.changeText(await screen.findByLabelText('Search moves'), 'zzzz');
    expect(await screen.findByText('No moves match. Try another word.')).toBeOnTheScreen();
  });
});
