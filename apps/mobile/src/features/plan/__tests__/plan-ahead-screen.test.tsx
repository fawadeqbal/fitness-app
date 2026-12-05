import type { TrainingProfile } from '@fitness/core';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import { createGeneratedPlanRepository } from '../api/generated-plan-repository';
import type { PlanRepository } from '../api/plan-repository';
import { PlanAheadScreen } from '../screens/plan-ahead-screen';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: jest.fn() }) }));
jest.mock('@/lib/ids', () => ({ newId: () => globalThis.crypto.randomUUID() }));

beforeEach(() => mockPush.mockClear());

const PROFILE: TrainingProfile = {
  id: 'user-1',
  displayName: 'Ayesha',
  goal: 'getFit',
  birthYear: 1998,
  heightCm: 165,
  sex: null,
  experience: 'new',
  place: 'both',
  equipment: [],
  gymKit: null,
  // Every day, so today and tomorrow both have a workout whatever day the test runs.
  trainingDays: [0, 1, 2, 3, 4, 5, 6],
  sessionMinutes: 30,
  focusMuscles: [],
  avoidMuscles: [],
  diet: 'none',
  isFasting: false,
  coachStyle: 'calm',
  planStartedOn: '2026-11-30',
  onboardedAt: 0,
};

const withGeneratedPlans = async (profile: TrainingProfile | null) => {
  const base = createTestRepositories();
  const plans = createGeneratedPlanRepository({
    profiles: base.trainingProfiles,
    checkIns: base.checkIns,
    exercises: () => base.exercises.list(),
    clock: Date.now,
  });
  if (profile) await base.trainingProfiles.save(profile);
  return { ...base, plans };
};

describe('Plan ahead', () => {
  it('lists today and tomorrow, and each move opens how to do it', async () => {
    await renderWithApp(<PlanAheadScreen />, await withGeneratedPlans(PROFILE));
    expect(await screen.findByRole('header', { name: 'Today' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Tomorrow' })).toBeOnTheScreen();
    const [firstMove, ...otherMoves] = screen.getAllByHintText(
      'Shows how to do it, with the 3D body',
    );
    expect(otherMoves.length).toBeGreaterThan(1);
    if (firstMove) await fireEvent.press(firstMove);
    expect(mockPush).toHaveBeenCalledWith(
      expect.objectContaining({ pathname: '/exercise/[exerciseId]' }),
    );
  });

  it('switches a day to home and rebuilds it with home moves', async () => {
    const repositories = await withGeneratedPlans(PROFILE);
    await renderWithApp(<PlanAheadScreen />, repositories);
    const where = await screen.findByLabelText('Tomorrow: home or gym?');
    expect(where).toBeOnTheScreen();
    const [, tomorrowHome] = screen.getAllByRole('radio', { name: 'Home' });
    expect(tomorrowHome).toBeDefined();
    if (tomorrowHome) await fireEvent.press(tomorrowHome);
    await waitFor(async () => {
      const saved = await repositories.checkIns.list();
      expect(saved.map((checkIn) => checkIn.place)).toEqual(['home']);
    });
    await waitFor(() => expect(screen.getAllByRole('radio', { name: 'Home' })[1]).toBeChecked());
    expect(screen.getAllByRole('radio', { name: 'Home' })[0]).not.toBeChecked();
  });

  it('asks a new person to set up their plan', async () => {
    await renderWithApp(<PlanAheadScreen />, await withGeneratedPlans(null));
    await fireEvent.press(await screen.findByRole('button', { name: 'Set up my plan' }));
    expect(mockPush).toHaveBeenCalledWith('/onboarding');
  });

  it('shows an error with retry, and recovers', async () => {
    const working = await withGeneratedPlans(PROFILE);
    const plans: PlanRepository = {
      ...working.plans,
      getAhead: jest
        .fn<ReturnType<PlanRepository['getAhead']>, Parameters<PlanRepository['getAhead']>>()
        .mockRejectedValueOnce(new Error('offline'))
        .mockImplementation(working.plans.getAhead),
    };
    await renderWithApp(<PlanAheadScreen />, { ...working, plans });
    await fireEvent.press(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('header', { name: 'Today' })).toBeOnTheScreen();
  });
});
