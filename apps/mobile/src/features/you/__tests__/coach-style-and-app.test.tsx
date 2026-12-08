import type { TrainingProfile } from '@fitness/core';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { savedAppearance } from '@/lib/appearance-preference';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import { AppSection } from '../components/app-section';
import { CoachStyleScreen } from '../screens/coach-style-screen';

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

describe('Coach style', () => {
  it('saves the picked style and shows how it sounds', async () => {
    const repositories = createTestRepositories();
    await repositories.trainingProfiles.save(PROFILE);
    await renderWithApp(<CoachStyleScreen />, repositories);
    const calm = await screen.findByRole('radio', { name: /^Calm/ });
    expect(calm).toBeChecked();
    expect(screen.getByText(/Nice work today/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: /^Hype/ }));
    await waitFor(async () =>
      expect((await repositories.trainingProfiles.list())[0]?.coachStyle).toBe('hype'),
    );
    expect(await screen.findByText(/Keep that fire going/)).toBeOnTheScreen();
  });

  it('asks to set up a plan first when there is none', async () => {
    await renderWithApp(<CoachStyleScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Edit your plan' }));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/onboarding', params: { mode: 'edit' } });
  });
});

describe('App settings', () => {
  it('switches appearance from a sheet and remembers it', async () => {
    await renderWithApp(<AppSection />);
    // Dark by default: the image-led look is dark first.
    await fireEvent.press(screen.getByRole('button', { name: 'Appearance, Dark' }));
    await fireEvent.press(screen.getByRole('radio', { name: /^Light/ }));
    expect(savedAppearance()).toBe('light');
    expect(screen.getByRole('button', { name: 'Appearance, Light' })).toBeOnTheScreen();
  });

  it('switches language from a sheet', async () => {
    await renderWithApp(<AppSection />);
    await fireEvent.press(screen.getByRole('button', { name: 'Language, English' }));
    await fireEvent.press(screen.getByRole('radio', { name: /Urdu/ }));
    expect(await screen.findByRole('button', { name: /^زبان/ })).toBeOnTheScreen();
  });
});
