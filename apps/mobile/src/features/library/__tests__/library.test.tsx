import { filterExercises } from '@fitness/core';
import { fireEvent, screen, within } from '@testing-library/react-native';

import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import { EXERCISE_CATALOGUE } from '../api/exercise-catalogue';
import { createBundledExerciseRepository } from '../api/exercise-repository';
import { ExerciseScreen } from '../screens/exercise-screen';
import { BodyScreen } from '../screens/body-screen';
import { ExerciseViewerScreen } from '../screens/exercise-viewer-screen';
import { TrainScreen } from '../screens/train-screen';
import { useLibraryFilterStore } from '../store/library-filter-store';

const mockPush = jest.fn();
const mockBack = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: mockBack }) }));

const count = (filter: Parameters<typeof filterExercises>[1]) =>
  filterExercises(EXERCISE_CATALOGUE, filter, 'en').length;

beforeEach(() => {
  useLibraryFilterStore.setState({
    browseBy: 'category',
    filter: {},
    isShowingAll: false,
  });
  mockPush.mockClear();
});

describe('Body tab', () => {
  it('picks a muscle, opens its moves, and closes the sheet before navigating', async () => {
    await renderWithApp(<BodyScreen />);
    expect(await screen.findByText('Tap a muscle to see its moves')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('muscle-quads'));
    const picked = screen.getByTestId('body-picked');
    expect(within(picked).getByRole('header', { name: 'Quads' })).toBeOnTheScreen();
    await fireEvent.press(within(picked).getByRole('button', { name: 'Exercises' }));
    const legs = screen.getByTestId('area-sheet');
    expect(within(legs).getByRole('header', { name: 'Legs' })).toBeOnTheScreen();
    const [close] = within(legs).getAllByRole('button', { name: 'Close' });
    if (close) await fireEvent.press(close);
    expect(screen.queryByTestId('area-sheet')).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    const back = screen.getByTestId('area-sheet');
    await fireEvent.press(within(back).getByRole('button', { name: /^Lat pulldown,/ }));
    expect(screen.queryByTestId('area-sheet')).toBeNull();
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/exercise/[exerciseId]',
      params: { exerciseId: 'lat-pulldown' },
    });

    await fireEvent.press(screen.getByRole('button', { name: 'Core' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Play a quick Core workout' }));
    expect(screen.queryByTestId('area-sheet')).toBeNull();
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/workout/[planId]',
      params: { planId: 'quick-core' },
    });
  });

  it('switches an area between Strength and Stretch', async () => {
    await renderWithApp(<BodyScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Chest' }));
    const chest = screen.getByTestId('area-sheet');
    expect(
      within(chest).getByRole('button', { name: /^Barbell bench press, Popular/ }),
    ).toBeOnTheScreen();
    await fireEvent.press(within(chest).getByRole('radio', { name: 'Stretch' }));
    expect(
      within(chest).getByRole('button', { name: /^Doorway chest stretch,/ }),
    ).toBeOnTheScreen();
    expect(within(chest).queryByRole('button', { name: /^Barbell bench press,/ })).toBeNull();
  });

  it('closes the picked muscle', async () => {
    await renderWithApp(<BodyScreen />);
    await fireEvent.press(await screen.findByTestId('muscle-chest'));
    await fireEvent.press(
      within(screen.getByTestId('body-picked')).getByRole('button', { name: 'Close' }),
    );
    expect(screen.queryByTestId('body-picked')).toBeNull();
  });
});

describe('Train: library', () => {
  it('browses by type, narrows by place and level, and clears back to browsing', async () => {
    await renderWithApp(<TrainScreen />);
    await screen.findByRole('header', { name: 'Common gym exercises' });
    expect(screen.getByPlaceholderText('Search exercises')).toBeOnTheScreen();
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
    await screen.findByRole('header', { name: 'Common gym exercises' });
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
    expect(screen.getByRole('header', { name: 'What it works' })).toBeOnTheScreen();
    expect(screen.getByText('Quads, Glutes')).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Back view. Muscles worked: Quads, Glutes/)).toBeOnTheScreen();
    expect(screen.queryByTestId('kit-swap')).toBeNull();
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

  it('opens the move in the full-screen 3D view', async () => {
    await renderWithApp(<ExerciseScreen exerciseId="goblet-squat" />);
    await fireEvent.press(
      await screen.findByRole('button', { name: 'Open the 3D view full screen' }),
    );
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/exercise/view/[exerciseId]',
      params: { exerciseId: 'goblet-squat' },
    });
  });

  it('shows the move full screen, and a way back when it is not in the library', async () => {
    await renderWithApp(<ExerciseViewerScreen exerciseId="goblet-squat" />);
    expect(await screen.findByRole('header', { name: 'Goblet squat' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Close the full-screen view' }));
    expect(mockBack).toHaveBeenCalled();
    await renderWithApp(<ExerciseViewerScreen exerciseId="no-such-move" />);
    expect(await screen.findByText("We couldn't find that exercise.")).toBeOnTheScreen();
  });

  it('logs a set or adds the move to a workout from the guide', async () => {
    await renderWithApp(<ExerciseScreen exerciseId="goblet-squat" />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Log a set' }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/log/[exerciseId]',
      params: { exerciseId: 'goblet-squat' },
    });
    await fireEvent.press(screen.getByRole('button', { name: 'Add to a workout' }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/plan/add/[exerciseId]',
      params: { exerciseId: 'goblet-squat' },
    });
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
