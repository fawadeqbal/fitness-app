import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import { AddExerciseScreen } from '../screens/add-exercise-screen';
import { WorkoutEditorScreen } from '../screens/workout-editor-screen';
import { withPlanner } from './setup';

const mockPush = jest.fn();
const mockReplace = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace, back: jest.fn() }),
}));
jest.mock('@/lib/ids', () => ({ newId: () => globalThis.crypto.randomUUID() }));

beforeEach(() => {
  mockPush.mockClear();
  mockReplace.mockClear();
});

const ENTRY = testUuid(1);
const today = () => {
  const date = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const withEmptyWorkout = async () => {
  const repositories = await withPlanner();
  await repositories.plannedEntries.save({
    id: ENTRY,
    day: today(),
    kind: 'workout',
    name: null,
    addedAt: 0,
    moves: [],
  });
  return repositories;
};

const savedMoves = async (repositories: Awaited<ReturnType<typeof withPlanner>>) => {
  const [entry] = await repositories.plannedEntries.list();
  return entry?.kind === 'workout' ? entry.moves : [];
};

describe('Workout editor', () => {
  it('adds moves, changes a dose, removes a move with undo, and starts', async () => {
    const repositories = await withEmptyWorkout();
    await renderWithApp(<WorkoutEditorScreen entryId={ENTRY} />, repositories);
    expect(await screen.findByText('No moves yet')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Add moves' }));
    await fireEvent.changeText(await screen.findByLabelText('Search moves'), 'goblet');
    await fireEvent.press(await screen.findByRole('button', { name: /^Goblet squat/ }));
    await waitFor(async () => expect(await savedMoves(repositories)).toHaveLength(1));
    await fireEvent.press(screen.getByRole('button', { name: 'Close' }));

    await fireEvent.press(await screen.findByRole('button', { name: /^Goblet squat, 3 × 10/ }));
    await fireEvent.press(screen.getByRole('button', { name: 'More Sets' }));
    await fireEvent.press(screen.getByRole('button', { name: 'More Weight' }));
    await waitFor(async () =>
      expect((await savedMoves(repositories))[0]).toMatchObject({ sets: 4, targetWeightKg: 2.5 }),
    );
    await fireEvent.press(screen.getByTestId('remove-move'));
    await waitFor(async () => expect(await savedMoves(repositories)).toHaveLength(0));
    await fireEvent.press(await screen.findByRole('button', { name: 'Undo' }));
    await waitFor(async () => expect(await savedMoves(repositories)).toHaveLength(1));

    await fireEvent.press(await screen.findByRole('button', { name: 'Start now' }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/workout/[planId]',
      params: { planId: `custom-${ENTRY}` },
    });
  });

  it('renames the workout', async () => {
    const repositories = await withEmptyWorkout();
    await renderWithApp(<WorkoutEditorScreen entryId={ENTRY} />, repositories);
    const field = await screen.findByLabelText('Workout name');
    await fireEvent.changeText(field, '  Leg day ');
    await fireEvent(field, 'blur');
    await waitFor(async () =>
      expect((await repositories.plannedEntries.list())[0]?.name).toBe('Leg day'),
    );
  });

  it('says so when the workout is gone', async () => {
    await renderWithApp(<WorkoutEditorScreen entryId={testUuid(9)} />, await withPlanner());
    expect(
      await screen.findByText('This workout is no longer on your calendar.'),
    ).toBeOnTheScreen();
  });
});

describe('Add to a workout from the guide', () => {
  it('joins a copy of the generated workout and opens it', async () => {
    const repositories = await withPlanner();
    await renderWithApp(<AddExerciseScreen exerciseId="goblet-squat" />, repositories);
    await fireEvent.press(await screen.findByTestId(`add-to-${today()}`));
    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith(
        expect.objectContaining({ pathname: '/plan/workout/[entryId]' }),
      ),
    );
    const moves = await savedMoves(repositories);
    expect(moves.at(-1)?.exerciseId).toBe('goblet-squat');
    expect(moves.length).toBeGreaterThan(1);
    expect((await repositories.checkIns.list())[0]?.isPlanOff).toBe(true);
  });

  it('starts a new workout on a free day, and shows a move already in it', async () => {
    const repositories = await withPlanner(null);
    await renderWithApp(<AddExerciseScreen exerciseId="push-up" />, repositories);
    expect(await screen.findAllByText('Starts a new workout')).not.toHaveLength(0);
    await fireEvent.press(screen.getByTestId(`add-to-${today()}`));
    await waitFor(async () => expect(await savedMoves(repositories)).toHaveLength(1));
    expect(await screen.findByText('Already in My workout')).toBeOnTheScreen();
  });
});
