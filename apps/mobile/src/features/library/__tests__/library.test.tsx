import { fireEvent, screen } from '@testing-library/react-native';

import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import { createBundledExerciseRepository } from '../api/exercise-repository';
import { ExerciseScreen } from '../screens/exercise-screen';
import { TrainScreen } from '../screens/train-screen';
import { useLibraryFilterStore } from '../store/library-filter-store';

const mockPush = jest.fn();
const mockBack = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: mockBack }) }));

beforeEach(() => {
  useLibraryFilterStore.getState().clear();
  mockPush.mockClear();
});

describe('Train library', () => {
  it('filters by muscle from the list, turning the body to show it', async () => {
    await renderWithApp(<TrainScreen />);
    expect(await screen.findByText('18 exercises')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Hamstrings' }));
    expect(screen.getByLabelText(/Back view of the body. Selected: Hamstrings/)).toBeOnTheScreen();
    expect(screen.getByText('5 exercises')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: /Romanian deadlift/ }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/exercise/[exerciseId]',
      params: { exerciseId: 'rdl' },
    });
  });

  it('selects by tapping the body and combines filters, with a way out of an empty result', async () => {
    await renderWithApp(<TrainScreen />);
    await fireEvent.press(await screen.findByTestId('muscle-chest'));
    expect(screen.getByText('3 exercises')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Gym' }));
    expect(await screen.findByRole('header', { name: 'No exercises match' })).toBeOnTheScreen();
    const [first] = screen.getAllByRole('button', { name: 'Clear filters' });
    if (!first) throw new Error('no button');
    await fireEvent.press(first);
    expect(screen.getByText('18 exercises')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('Search exercises'), 'plank');
    expect(screen.getByText('1 exercise')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Advanced' }));
    expect(screen.getByText('0 exercises')).toBeOnTheScreen();
  });
});

describe('Exercise detail', () => {
  it('shows the muscles on the body, the steps and a tip', async () => {
    await renderWithApp(<ExerciseScreen exerciseId="glute-bridge" />);
    expect(await screen.findByRole('header', { name: 'Glute bridge' })).toBeOnTheScreen();
    expect(
      screen.getByLabelText('Muscles worked: Glutes. Helpers: Hamstrings, Lower back'),
    ).toBeOnTheScreen();
    expect(screen.getByText('1. Lie on your back, knees bent, feet flat.')).toBeOnTheScreen();
    expect(screen.getByText('Push through your heels.')).toBeOnTheScreen();
  });

  it('explains a missing exercise and offers a way back', async () => {
    await renderWithApp(<ExerciseScreen exerciseId="nope" />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Back to library' }));
    expect(mockBack).toHaveBeenCalled();
  });

  it('offers retry when the library fails to load', async () => {
    const exercises = createBundledExerciseRepository();
    jest.spyOn(exercises, 'getById').mockRejectedValueOnce(new Error('disk'));
    await renderWithApp(
      <ExerciseScreen exerciseId="plank" />,
      createTestRepositories({ exercises }),
    );
    await fireEvent.press(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('header', { name: 'Plank' })).toBeOnTheScreen();
  });
});
