import type { WorkoutPlan } from '@fitness/core';
import { act, fireEvent, screen } from '@testing-library/react-native';

import { createMockPlanRepository, FULL_BODY_B, type PlanRepository } from '@/features/plan';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import { TodayScreen } from '../screens/today-screen';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

beforeEach(() => mockPush.mockClear());

describe('Today', () => {
  it("shows today's workout with one primary action that opens the player", async () => {
    await renderWithApp(<TodayScreen />);
    expect(await screen.findByRole('header', { name: 'Full body B' })).toBeOnTheScreen();
    expect(screen.getByText('28 min · 5 moves')).toBeOnTheScreen();
    expect(screen.getByLabelText(/Move 0 of 30 minutes/)).toBeOnTheScreen();
    expect(screen.getByLabelText('Everything saved')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Start workout' }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/workout/[planId]',
      params: { planId: FULL_BODY_B.id },
    });
  });

  it('marks the workout done and counts the minutes once a session is finished today', async () => {
    const repositories = createTestRepositories();
    const startedAt = Date.now() - 20 * 60_000;
    await repositories.workoutLog.saveSession({
      id: testUuid(1),
      planId: FULL_BODY_B.id,
      startedAt,
      finishedAt: Date.now(),
    });
    await renderWithApp(<TodayScreen />, repositories);
    expect(await screen.findByText('Workout done')).toBeOnTheScreen();
    expect(screen.getByText('20 / 30 min')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Start workout' })).toBeNull();
  });

  it('shows a kind rest-day state when nothing is planned', async () => {
    await renderWithApp(
      <TodayScreen />,
      createTestRepositories({ plans: createMockPlanRepository([]) }),
    );
    expect(await screen.findByRole('header', { name: 'Rest day' })).toBeOnTheScreen();
  });

  it('shows loading, then an error with retry, and recovers', async () => {
    // The first load waits until the test fails it, so the loading state is checked deterministically.
    let failFirstLoad: (error: Error) => void = () => undefined;
    const plans: PlanRepository = {
      getToday: jest
        .fn<Promise<WorkoutPlan | null>, [number]>()
        .mockImplementationOnce(() => new Promise((_resolve, reject) => (failFirstLoad = reject)))
        .mockResolvedValue(FULL_BODY_B),
      getById: jest.fn(async () => null),
    };
    await renderWithApp(<TodayScreen />, createTestRepositories({ plans }));
    expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeOnTheScreen();
    await act(async () => failFirstLoad(new Error('offline')));
    expect(await screen.findByText("We couldn't load today's plan.")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('header', { name: 'Full body B' })).toBeOnTheScreen();
  });
});
