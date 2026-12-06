import type { TrainingProfile } from '@fitness/core';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import { createGeneratedPlanRepository } from '../api/generated-plan-repository';
import { QuickStartRail } from '../components/quick-start-rail';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: jest.fn() }) }));

const PROFILE: TrainingProfile = {
  id: 'user-1',
  displayName: 'Ayesha',
  goal: 'buildMuscle',
  birthYear: 1998,
  heightCm: 165,
  sex: 'female',
  experience: 'new',
  place: 'gym',
  equipment: [],
  gymKit: null,
  trainingDays: [0, 2, 4],
  sessionMinutes: 30,
  focusMuscles: [],
  avoidMuscles: [],
  diet: 'halal',
  isFasting: false,
  coachStyle: 'calm',
  planStartedOn: '2026-12-07',
  onboardedAt: 0,
};

const setup = async (isOnboarded: boolean) => {
  const base = createTestRepositories();
  if (isOnboarded) await base.trainingProfiles.save(PROFILE);
  const plans = createGeneratedPlanRepository({
    profiles: base.trainingProfiles,
    checkIns: base.checkIns,
    entries: base.plannedEntries,
    exercises: () => base.exercises.list(),
    clock: Date.now,
  });
  return { ...base, plans };
};

describe('QuickStartRail', () => {
  it('lists playable quick workouts, the suggested one first and tagged', async () => {
    await renderWithApp(
      <QuickStartRail title="Quick workouts" hint="Pick one" suggested="legs" />,
      await setup(true),
    );
    const legs = await screen.findByRole('button', { name: /^Legs, \d+ moves · \d+ min, Fresh$/ });
    expect(screen.getByLabelText('Quick workouts')).toBeOnTheScreen();
    expect(screen.getByTestId('quick-full')).toBeOnTheScreen();
    await fireEvent.press(legs);
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/workout/[planId]',
      params: { planId: 'quick-legs' },
    });
  });

  it('stays hidden before onboarding, when nothing can be built', async () => {
    await renderWithApp(
      <QuickStartRail title="Quick workouts" hint="Pick one" />,
      await setup(false),
    );
    await waitFor(() => expect(screen.queryByText('Quick workouts')).toBeNull());
  });
});
