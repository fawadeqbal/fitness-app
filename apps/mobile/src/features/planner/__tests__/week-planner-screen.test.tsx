import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import type { PlanRepository } from '@/features/plan';
import { renderWithApp } from '@/test-utils/render';

import { WeekPlannerScreen } from '../screens/week-planner-screen';
import { withPlanner } from './setup';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: jest.fn() }) }));
jest.mock('@/lib/ids', () => ({ newId: () => globalThis.crypto.randomUUID() }));

beforeEach(() => mockPush.mockClear());

const openMenu = async (name: RegExp) =>
  fireEvent.press(await screen.findByRole('button', { name }));

describe('Weekly planner', () => {
  it('shows the week with today picked and the generated workout on it', async () => {
    await renderWithApp(<WeekPlannerScreen />, await withPlanner());
    expect(await screen.findByRole('header', { name: 'Today' })).toBeOnTheScreen();
    expect(screen.getAllByRole('tab')).toHaveLength(7);
    expect(await screen.findByText('Your plan')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Start workout' }));
    expect(mockPush).toHaveBeenCalledWith(
      expect.objectContaining({ pathname: '/workout/[planId]' }),
    );
  });

  it('removes the generated workout from a day, with undo', async () => {
    const repositories = await withPlanner();
    await renderWithApp(<WeekPlannerScreen />, repositories);
    await openMenu(/^Options for Full body/);
    await fireEvent.press(screen.getByRole('button', { name: 'Remove from Today' }));
    expect(await screen.findByText('Nothing planned')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(await screen.findByText('Your plan')).toBeOnTheScreen();
    const [checkIn] = await repositories.checkIns.list();
    expect(checkIn?.isPlanOff).toBe(false);
  });

  it('adds an activity to a day, ticks it off and moves it to tomorrow', async () => {
    const repositories = await withPlanner(null);
    await renderWithApp(<WeekPlannerScreen />, repositories);
    await fireEvent.press(await screen.findByRole('button', { name: 'Add to Today' }));
    await fireEvent.press(screen.getByRole('button', { name: /^Activity/ }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Run' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Five minutes more' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('button', { name: 'Run, 35 min' })).toBeOnTheScreen();

    await openMenu(/^Options for Run/);
    await fireEvent.press(screen.getByRole('button', { name: 'Mark as done' }));
    expect(await screen.findByText('Done')).toBeOnTheScreen();

    await openMenu(/^Options for Run/);
    await fireEvent.press(screen.getByRole('button', { name: 'Move to another day' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Tomorrow' }));
    expect(await screen.findByText('Nothing planned')).toBeOnTheScreen();
    const [entry] = await repositories.plannedEntries.list();
    expect(entry).toMatchObject({ kind: 'activity', activity: 'run', durationMin: 35 });
    expect(entry?.day).not.toBe(undefined);
  });

  it('copies the generated workout to edit it, and builds a new one', async () => {
    const repositories = await withPlanner();
    await renderWithApp(<WeekPlannerScreen />, repositories);
    await openMenu(/^Options for Full body/);
    await fireEvent.press(screen.getByRole('button', { name: 'Edit' }));
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith(
        expect.objectContaining({ pathname: '/plan/workout/[entryId]' }),
      ),
    );
    const [copy] = await repositories.plannedEntries.list();
    expect(copy?.kind === 'workout' && copy.moves.length).toBeGreaterThan(0);
    expect((await repositories.checkIns.list())[0]?.isPlanOff).toBe(true);

    mockPush.mockClear();
    await fireEvent.press(screen.getByRole('button', { name: 'Add to Today' }));
    await fireEvent.press(screen.getByRole('button', { name: /^Build a workout/ }));
    expect(mockPush).toHaveBeenCalledWith(
      expect.objectContaining({ pathname: '/plan/workout/[entryId]' }),
    );
    expect(await repositories.plannedEntries.list()).toHaveLength(2);
  });

  it('goes to next week and back to this week', async () => {
    await renderWithApp(<WeekPlannerScreen />, await withPlanner());
    await fireEvent.press(await screen.findByRole('button', { name: 'Next week' }));
    expect(screen.queryByRole('header', { name: 'Today' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'This week' }));
    expect(await screen.findByRole('header', { name: 'Today' })).toBeOnTheScreen();
  });

  it('asks a new person to set up their plan', async () => {
    await renderWithApp(<WeekPlannerScreen />, await withPlanner(null));
    await fireEvent.press(await screen.findByRole('button', { name: 'Set up my plan' }));
    expect(mockPush).toHaveBeenCalledWith('/onboarding');
  });

  it('shows an error with retry, and recovers', async () => {
    const working = await withPlanner();
    const plans: PlanRepository = {
      ...working.plans,
      getAgenda: jest
        .fn<ReturnType<PlanRepository['getAgenda']>, Parameters<PlanRepository['getAgenda']>>()
        .mockRejectedValueOnce(new Error('offline'))
        .mockImplementation(working.plans.getAgenda),
    };
    await renderWithApp(<WeekPlannerScreen />, { ...working, plans });
    await fireEvent.press(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Your plan')).toBeOnTheScreen();
  });
});
