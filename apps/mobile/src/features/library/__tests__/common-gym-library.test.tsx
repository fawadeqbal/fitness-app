import {
  COMMON_EXERCISES,
  GYM_KIT_CHOICES,
  motionFor,
  type KitItem,
  type TrainingProfile,
} from '@fitness/core';
import { fireEvent, screen, waitFor, within } from '@testing-library/react-native';

import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import { EXERCISE_CATALOGUE } from '../api/exercise-catalogue';
import { ExerciseScreen } from '../screens/exercise-screen';
import { GymKitScreen } from '../screens/gym-kit-screen';
import { TrainScreen } from '../screens/train-screen';
import { useLibraryFilterStore } from '../store/library-filter-store';

const mockPush = jest.fn();
const mockBack = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: mockBack }) }));

const profile = (gymKit: KitItem[] | null): TrainingProfile => ({
  id: 'local',
  displayName: 'Ayesha',
  goal: 'buildMuscle',
  birthYear: 1998,
  heightCm: 165,
  sex: null,
  experience: 'some',
  place: 'gym',
  equipment: [],
  gymKit,
  trainingDays: [0, 2, 4],
  sessionMinutes: 45,
  focusMuscles: [],
  avoidMuscles: [],
  diet: 'none',
  isFasting: false,
  coachStyle: 'calm',
  planStartedOn: '2026-11-30',
  onboardedAt: Date.parse('2026-12-01T06:00:00.000Z'),
});

const withProfile = async (gymKit: KitItem[] | null) => {
  const repositories = createTestRepositories();
  await repositories.trainingProfiles.save(profile(gymKit));
  return repositories;
};

const openLibrary = async () => {
  await screen.findByRole('header', { name: 'Common gym exercises' });
};

beforeEach(() => {
  useLibraryFilterStore.setState({
    browseBy: 'category',
    filter: {},
    isShowingAll: false,
  });
  mockPush.mockClear();
  mockBack.mockClear();
});

describe('the bundled library', () => {
  it('holds every common gym move', () => {
    const ids = new Set(EXERCISE_CATALOGUE.map((exercise) => exercise.id));
    expect(COMMON_EXERCISES.filter((entry) => !ids.has(entry.id))).toEqual([]);
  });

  it('keeps the 3D guides linked from the common list', () => {
    const guided = [
      'barbell-back-squat',
      'push-up',
      'db-bench',
      'lat-pulldown',
      'leg-press',
      'rdl',
    ];
    const byId = new Map(EXERCISE_CATALOGUE.map((exercise) => [exercise.id, exercise]));
    for (const id of guided) {
      expect(COMMON_EXERCISES.some((entry) => entry.id === id)).toBe(true);
      const exercise = byId.get(id);
      expect(exercise && motionFor(exercise)).toBe(exercise?.motionId);
    }
  });
});

describe('Train: common gym exercises', () => {
  it('opens on the common moves by body area, most common first', async () => {
    await renderWithApp(<TrainScreen />);
    await openLibrary();
    expect(screen.getByRole('header', { name: 'Common gym exercises' })).toBeOnTheScreen();
    for (const area of ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core', 'Cardio']) {
      expect(screen.getByRole('header', { name: area })).toBeOnTheScreen();
    }
    expect(screen.getByRole('button', { name: /^Barbell bench press, Popular/ })).toBeOnTheScreen();
    // Rows lead with the move's 3D picture and read their tags: kind of exercise and main muscle.
    expect(
      screen.getByRole('button', { name: 'Lat pulldown, Popular, Strength, Lats' }),
    ).toBeOnTheScreen();
    // The most popular moves also show as big picture cards above the list.
    expect(screen.getByRole('header', { name: 'Most popular' })).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: 'Barbell bench press, Strength, Chest' }),
    ).toBeOnTheScreen();
    // Less common moves are not deleted, only one tap away.
    expect(screen.queryByRole('button', { name: /^Cobra,/ })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'More exercises' }));
    expect(screen.getByRole('button', { name: 'Movement' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Back to common exercises' }));
    expect(screen.getByRole('header', { name: 'Common gym exercises' })).toBeOnTheScreen();
  });

  it('keeps gym details and counts off Train (they live in Your day and You)', async () => {
    await renderWithApp(<TrainScreen />);
    await openLibrary();
    expect(screen.queryByRole('button', { name: 'Pick my gym equipment' })).toBeNull();
    expect(screen.queryByText(/moves$/)).toBeNull();
    expect(screen.getByPlaceholderText('Search exercises')).toBeOnTheScreen();
  });

  it("only shows moves the person's gym has the kit for", async () => {
    await renderWithApp(<TrainScreen />, await withProfile(['dumbbell', 'bench']));
    await openLibrary();
    expect(await screen.findByRole('button', { name: /^Dumbbell bench press,/ })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: /^Plank, Popular/ })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /^Lat pulldown,/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Barbell bench press,/ })).toBeNull();
  });
});

describe('Exercise guide: missing kit', () => {
  it("offers same-area swaps the person's gym can do, and a way to edit the kit", async () => {
    await renderWithApp(
      <ExerciseScreen exerciseId="lat-pulldown" />,
      await withProfile(['dumbbell', 'bench']),
    );
    const card = await screen.findByTestId('kit-swap');
    expect(
      within(card).getByRole('header', { name: 'Your gym does not have the kit for this' }),
    ).toBeOnTheScreen();
    const swaps = within(card).getAllByRole('button', { name: /^(?!Edit)/ });
    expect(swaps.length).toBeGreaterThan(0);
    expect(within(card).queryByRole('button', { name: /^Lat pulldown,/ })).toBeNull();
    await fireEvent.press(within(card).getByRole('button', { name: 'Edit my gym equipment' }));
    expect(mockPush).toHaveBeenCalledWith('/gym-kit');
  });
});

describe('Gym equipment settings', () => {
  it('saves what the gym has', async () => {
    const repositories = await withProfile(null);
    await renderWithApp(<GymKitScreen />, repositories);
    expect(
      await screen.findByRole('header', { name: 'What does your gym have?' }),
    ).toBeOnTheScreen();
    // Not asked yet: everything starts ticked, so people only untick what is missing.
    await fireEvent.press(screen.getByRole('button', { name: 'Cable machine' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Rowing machine' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(mockBack).toHaveBeenCalled());
    const [saved] = await repositories.trainingProfiles.list();
    expect(saved?.gymKit).toEqual(
      GYM_KIT_CHOICES.filter((item) => item !== 'cable' && item !== 'rower'),
    );
  });

  it('points people without a plan to set one up', async () => {
    await renderWithApp(<GymKitScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Set up my plan' }));
    expect(mockPush).toHaveBeenCalledWith('/onboarding');
  });
});
