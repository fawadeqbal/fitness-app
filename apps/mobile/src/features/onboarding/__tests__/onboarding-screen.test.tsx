import { fireEvent, screen } from '@testing-library/react-native';

import { HEALTH_METRICS } from '@fitness/core';

import { createMemoryHealthReader } from '@/lib/health-connect';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import { OnboardingScreen } from '../index';

const mockRouter = { back: jest.fn(), replace: jest.fn() };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));
jest.mock('@/lib/ids', () => ({ newId: () => globalThis.crypto.randomUUID() }));

beforeEach(() => {
  mockRouter.back.mockClear();
  mockRouter.replace.mockClear();
});

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));

/** Answers only what is required, up to the health data step. */
const goToHealthStep = async () => {
  await press("Let's go");
  await screen.findByRole('header', { name: 'What brings you here?' });
  await fireEvent.press(screen.getByText('Build muscle'));
  await press('Continue');
  await screen.findByRole('header', { name: 'A bit about you' });
  await press('Continue'); // about
  await press('Continue'); // experience
  await press('Skip'); // schedule
  await press('Skip'); // limits
  await press('Skip'); // food
  await screen.findByRole('header', { name: 'Bring in your health data' });
};

describe('Onboarding', () => {
  it('asks one question per step, saves the plan and offers a first win', async () => {
    const repositories = createTestRepositories();
    await renderWithApp(<OnboardingScreen mode="create" />, repositories);

    await press("Let's go");
    expect(await screen.findByRole('header', { name: 'What brings you here?' })).toBeOnTheScreen();
    // A goal is needed before Continue does anything.
    await press('Continue');
    expect(screen.getByRole('header', { name: 'What brings you here?' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByText('Build muscle'));
    await press('Continue');

    expect(await screen.findByRole('header', { name: 'A bit about you' })).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('What should I call you?'), 'Ayesha');
    // Age, height and weight are sliders; screen readers step them by one.
    await fireEvent(screen.getByRole('adjustable', { name: 'Age' }), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(screen.getByRole('adjustable', { name: 'Age' })).toHaveAccessibilityValue({ now: 26 });
    await press('Continue');
    await press('Continue'); // experience
    // Untick every day, then skip: the plan keeps the default days rather than none.
    for (const day of ['Monday', 'Wednesday', 'Friday']) {
      await fireEvent.press(screen.getByRole('checkbox', { name: day }));
    }
    expect(screen.getByText('Pick at least one day.')).toBeOnTheScreen();
    await press('Skip'); // schedule
    await press('Skip'); // limits
    await press('Skip'); // food
    expect(screen.getByRole('header', { name: 'Bring in your health data' })).toBeOnTheScreen();
    // Not an Android phone with Health Connect: a kind note, and the step simply continues.
    expect(await screen.findByText(/Health Connect isn't on this phone/)).toBeOnTheScreen();
    await press('Continue'); // devices

    expect(
      await screen.findByRole('header', { name: 'Your 4-week plan is ready' }),
    ).toBeOnTheScreen();
    await press('Looks good');

    expect(
      await screen.findByRole('header', { name: "Let's get your first win" }),
    ).toBeOnTheScreen();
    const [profile] = await repositories.trainingProfiles.list();
    expect(profile).toMatchObject({ displayName: 'Ayesha', goal: 'buildMuscle' });
    expect(profile?.trainingDays).toEqual([0, 2, 4]);

    await press('Start 5-minute starter');
    expect(mockRouter.replace).toHaveBeenCalledWith({
      pathname: '/workout/[planId]',
      params: { planId: 'starter' },
    });
  });

  it('asks gym-goers what their gym has and saves it', async () => {
    const repositories = createTestRepositories();
    await renderWithApp(<OnboardingScreen mode="create" />, repositories);
    await press("Let's go");
    await screen.findByRole('header', { name: 'What brings you here?' });
    await fireEvent.press(screen.getByText('Build muscle'));
    await press('Continue');
    await screen.findByRole('header', { name: 'A bit about you' });
    await press('Continue');
    await fireEvent.press(screen.getByRole('radio', { name: 'Gym' }));
    await press('Continue'); // experience
    expect(
      await screen.findByRole('header', { name: 'What does your gym have?' }),
    ).toBeOnTheScreen();
    await press('Barbell');
    await press('Continue'); // gym
    await press('Skip'); // schedule
    await press('Skip'); // limits
    await press('Skip'); // food
    await screen.findByTestId('health-unavailable');
    await press('Continue'); // devices
    await press('Looks good');
    await screen.findByRole('header', { name: "Let's get your first win" });
    const [profile] = await repositories.trainingProfiles.list();
    expect(profile?.gymKit).toContain('dumbbell');
    expect(profile?.gymKit).not.toContain('barbell');
  });

  it('connects Health Connect with the same sheets as Today, then moves on', async () => {
    const health = createMemoryHealthReader();
    await renderWithApp(<OnboardingScreen mode="create" />, createTestRepositories({ health }));
    await goToHealthStep();
    expect(await screen.findByTestId('health-connect-card')).toBeOnTheScreen();
    expect(screen.getByText('Garmin Connect')).toBeOnTheScreen();
    expect(screen.getAllByText('Coming later')).toHaveLength(3);
    await press('Connect Health Connect');
    expect(screen.getByRole('header', { name: "Here is what we'll read" })).toBeOnTheScreen();
    expect(health.requests).toHaveLength(0);
    await press('Continue'); // consent sheet
    expect(health.requests).toEqual([HEALTH_METRICS]);
    expect(await screen.findByRole('header', { name: "You're connected" })).toBeOnTheScreen();
    expect(screen.getByText('16 of 16 shared')).toBeOnTheScreen();
    await press('Done');
    expect(
      await screen.findByRole('header', { name: 'Your 4-week plan is ready' }),
    ).toBeOnTheScreen();
  });

  it('lets the person skip the health step without asking', async () => {
    const health = createMemoryHealthReader();
    await renderWithApp(<OnboardingScreen mode="create" />, createTestRepositories({ health }));
    await goToHealthStep();
    await screen.findByTestId('health-connect-card');
    await press('Skip for now');
    expect(
      await screen.findByRole('header', { name: 'Your 4-week plan is ready' }),
    ).toBeOnTheScreen();
    expect(health.requests).toHaveLength(0);
  });

  it('goes back a step, and leaves from the first step', async () => {
    await renderWithApp(<OnboardingScreen mode="create" />);
    await press("Let's go");
    await screen.findByRole('header', { name: 'What brings you here?' });
    await press('Back');
    expect(await screen.findByText("Hi, I'm Max.")).toBeOnTheScreen();
  });
});
