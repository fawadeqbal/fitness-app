import { filterExercises } from '@fitness/core';
import { fireEvent, screen } from '@testing-library/react-native';

import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import { EXERCISE_CATALOGUE } from '../api/exercise-catalogue';
import { createBundledExerciseRepository } from '../api/exercise-repository';
import { ExerciseScreen } from '../screens/exercise-screen';
import { TrainScreen } from '../screens/train-screen';
import { useLibraryFilterStore } from '../store/library-filter-store';

const mockPush = jest.fn();
const mockBack = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: mockBack }) }));

const count = (filter: Parameters<typeof filterExercises>[1]) =>
  filterExercises(EXERCISE_CATALOGUE, filter, 'en').length;

beforeEach(() => {
  useLibraryFilterStore.setState({
    view: 'body',
    browseBy: 'category',
    filter: {},
    isShowingAll: false,
  });
  mockPush.mockClear();
});

describe('Train: body', () => {
  it('lists the moves for a muscle picked on the body, turning it to show the muscle', async () => {
    await renderWithApp(<TrainScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'All muscles as a list' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Hamstrings' }));
    expect(screen.getByLabelText(/Back view of the body. Selected: Hamstrings/)).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Moves for Hamstrings' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: /^Romanian deadlift, 3D/ }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/exercise/[exerciseId]',
      params: { exerciseId: 'rdl' },
    });
  });
});

describe('Train: library', () => {
  it('browses by type, narrows by place and level, and clears back to browsing', async () => {
    await renderWithApp(<TrainScreen />);
    await fireEvent.press(await screen.findByRole('radio', { name: 'Library' }));
    expect(
      screen.getByPlaceholderText(`Search ${EXERCISE_CATALOGUE.length} moves`),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'More exercises' }));
    await fireEvent.press(
      screen.getByRole('button', {
        name: `Yoga, Poses, breath and flow · ${count({ category: 'yoga' })} moves`,
      }),
    );
    expect(screen.getByText(`${count({ category: 'yoga' })} moves`)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: 'Gym' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Advanced' }));
    const left = count({ category: 'yoga', place: 'gym', level: 'advanced' });
    expect(screen.getByText(`${left} ${left === 1 ? 'move' : 'moves'}`)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Remove filter Yoga' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Clear all' }));
    expect(screen.getByRole('button', { name: 'Movement' })).toBeOnTheScreen();
  });

  it('browses by equipment and shows a kind empty state with a way out', async () => {
    await renderWithApp(<TrainScreen />);
    await fireEvent.press(await screen.findByRole('radio', { name: 'Library' }));
    await fireEvent.press(screen.getByRole('button', { name: 'More exercises' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Equipment' }));
    await fireEvent.press(
      screen.getByRole('button', { name: `No equipment, ${count({ kit: 'none' })} moves` }),
    );
    await fireEvent.changeText(screen.getByLabelText('Search exercises'), 'zzz');
    expect(await screen.findByRole('header', { name: 'No moves match' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByRole('button', { name: 'Movement' })).toBeOnTheScreen();
  });
});

describe('Exercise guide', () => {
  it('shows the body, facts, numbered steps, mistakes, the tip and other versions', async () => {
    await renderWithApp(<ExerciseScreen exerciseId="goblet-squat" />);
    expect(await screen.findByRole('header', { name: 'Goblet squat' })).toBeOnTheScreen();
    expect(screen.getByText('3D · moving')).toBeOnTheScreen();
    expect(
      screen.getByLabelText('Muscles worked: Quads, Glutes. Helpers: Abs, Hamstrings'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Dumbbells')).toBeOnTheScreen();
    expect(screen.getByText('Keep your knees in line with your toes.')).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Common mistakes' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Other ways to do it' })).toBeOnTheScreen();
  });

  it('plays every move, including ones without a guided motion', async () => {
    await renderWithApp(<ExerciseScreen exerciseId="glute-bridge" />);
    expect(await screen.findByText('3D · moving')).toBeOnTheScreen();
    expect(screen.queryByText('3D · muscles')).toBeNull();
    expect(screen.getByText('Lie on your back, knees bent, feet flat.')).toBeOnTheScreen();
  });

  it('explains a missing exercise and offers a way back', async () => {
    await renderWithApp(<ExerciseScreen exerciseId="nope" />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Back to library' }));
    expect(mockBack).toHaveBeenCalled();
  });

  it('offers retry when the library fails to load', async () => {
    const exercises = createBundledExerciseRepository();
    jest.spyOn(exercises, 'list').mockRejectedValueOnce(new Error('disk'));
    await renderWithApp(
      <ExerciseScreen exerciseId="plank" />,
      createTestRepositories({ exercises }),
    );
    await fireEvent.press(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('header', { name: 'Plank' })).toBeOnTheScreen();
  });
});
