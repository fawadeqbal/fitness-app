import type { WorkoutPlan } from '@fitness/core';
import { onlineManager } from '@tanstack/react-query';
import { act, fireEvent, screen } from '@testing-library/react-native';

import { createMockPlanRepository, FULL_BODY_B, type PlanRepository } from '@/features/plan';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import { DailyWinsSection } from '../components/daily-wins-section';
import { TodayScreen } from '../screens/today-screen';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/lib/ids', () => ({ newId: () => globalThis.crypto.randomUUID() }));
// The app reads time only through lib/clock. Pin it to midday so a session that started minutes
// ago never falls on yesterday when the suite runs just after midnight.
const mockNowMs = new Date().setHours(12, 0, 0, 0);
jest.mock('@/lib/clock', () => ({ MS_PER_SEC: 1000, now: () => mockNowMs }));

beforeEach(() => mockPush.mockClear());

describe('Today', () => {
  it("shows today's workout with one primary action that opens the player", async () => {
    await renderWithApp(<TodayScreen />);
    expect(await screen.findByRole('header', { name: 'Full body B' })).toBeOnTheScreen();
    expect(screen.getByText('28 min · 5 moves')).toBeOnTheScreen();
    // Clean: no eyebrow, no muscle list, no "Everything saved" while nothing waits to sync.
    expect(screen.queryByText(/^Works /)).toBeNull();
    expect(screen.queryByText(/WEEK \d/)).toBeNull();
    // Image-led and clean: the picture card, its tags, and no rings, totals or shortcuts.
    expect(screen.getByText("Today's workout")).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: 'Activity' })).toBeNull();
    expect(screen.queryByRole('header', { name: 'Shortcuts' })).toBeNull();
    expect(screen.queryByLabelText(/exercise 0 of 30 minutes/)).toBeNull();
    expect(screen.queryByLabelText('Everything saved')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Start workout' }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/workout/[planId]',
      params: { planId: FULL_BODY_B.id },
    });
  });

  it('opens Your day for the small numbers, and the Body tab by muscle', async () => {
    await renderWithApp(<TodayScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Your day' }));
    expect(mockPush).toHaveBeenCalledWith('/your-day');
    await fireEvent.press(
      screen.getByRole('button', { name: 'Train by muscle, Tap a muscle to see its moves' }),
    );
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/body');
  });

  it('shows the popular moves as picture cards', async () => {
    await renderWithApp(<TodayScreen />);
    expect(await screen.findByRole('header', { name: 'Popular moves' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: /^Barbell bench press, Strength/ }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/exercise/[exerciseId]',
      params: { exerciseId: 'barbell-bench' },
    });
  });

  it('marks the workout done and counts the minutes once a session is finished today', async () => {
    const repositories = createTestRepositories();
    const startedAt = mockNowMs - 20 * 60_000;
    await repositories.workoutLog.saveSession({
      id: testUuid(1),
      planId: FULL_BODY_B.id,
      startedAt,
      finishedAt: mockNowMs,
    });
    await renderWithApp(<TodayScreen />, repositories);
    expect(await screen.findByText('Workout done')).toBeOnTheScreen();
    expect(screen.getByText('DONE TODAY')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Start workout' })).toBeNull();
  });

  it('shows a kind rest-day state when nothing is planned', async () => {
    await renderWithApp(
      <TodayScreen />,
      createTestRepositories({ plans: createMockPlanRepository([]) }),
    );
    expect(
      await screen.findByRole('header', { name: 'Recovery is training too' }),
    ).toBeOnTheScreen();
    expect(screen.getByText('REST DAY')).toBeOnTheScreen();
  });

  it('offers quick workouts to play on a rest day', async () => {
    const plans: PlanRepository = {
      getToday: async () => null,
      getById: async (planId) => (planId === 'quick-full' ? { ...FULL_BODY_B, id: planId } : null),
      getAhead: async () => [],
      getAgenda: async () => [],
    };
    await renderWithApp(<TodayScreen />, createTestRepositories({ plans }));
    expect(
      await screen.findByRole('header', { name: 'Feel like moving today?' }),
    ).toBeOnTheScreen();
    await fireEvent.press(await screen.findByTestId('quick-full'));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/workout/[planId]',
      params: { planId: 'quick-full' },
    });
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
      getAhead: jest.fn(async () => []),
      getAgenda: async () => [],
    };
    await renderWithApp(<TodayScreen />, createTestRepositories({ plans }));
    expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeOnTheScreen();
    await act(async () => failFirstLoad(new Error('offline')));
    expect(await screen.findByText("We couldn't load today's plan.")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('header', { name: 'Full body B' })).toBeOnTheScreen();
  });

  it('keeps the check-in, quests, coach tip and week off Today', async () => {
    await renderWithApp(<TodayScreen />);
    await screen.findByRole('header', { name: 'Full body B' });
    expect(screen.queryByText('Check in to see your readiness')).toBeNull();
    expect(screen.queryByRole('header', { name: 'Daily quests' })).toBeNull();
    expect(screen.queryByRole('header', { name: 'How do you feel?' })).toBeNull();
  });

  it('checks in a mood on the daily wins, replies kindly and shows readiness', async () => {
    await renderWithApp(<DailyWinsSection />);
    expect(await screen.findByText('Check in to see your readiness')).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Daily quests' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('mood-1'));
    expect(
      await screen.findByText("Let's keep it light today. I lowered the weights by 10%."),
    ).toBeOnTheScreen();
    expect(screen.getByText('Readiness: take it steady')).toBeOnTheScreen();
  });

  it('shows one clear offline notice instead of the small sync pill', async () => {
    await renderWithApp(<TodayScreen />);
    await screen.findByRole('header', { name: 'Full body B' });
    await act(async () => onlineManager.setOnline(false));
    expect(await screen.findByTestId('offline-notice')).toHaveTextContent(
      'No signal. Your logs are saved and will sync later.',
    );
    expect(screen.getAllByText('No signal. Your logs are saved and will sync later.')).toHaveLength(
      1,
    );
    await act(async () => onlineManager.setOnline(true));
  });

  it('greets a new person without streak or level pills (they live on Progress)', async () => {
    await renderWithApp(<TodayScreen />);
    await screen.findByRole('header', { name: 'Full body B' });
    expect(screen.queryByText(/week streak/)).toBeNull();
    expect(screen.queryByText(/^Level \d/)).toBeNull();
  });

  it('shows the plan error in a card, with the rest of the day still there', async () => {
    const plans: PlanRepository = {
      ...createMockPlanRepository([]),
      getToday: async () => {
        throw new Error('disk');
      },
    };
    await renderWithApp(<TodayScreen />, createTestRepositories({ plans }));
    expect(
      await screen.findByText("We couldn't load today's plan.", {}, { timeout: 4000 }),
    ).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Your day' })).toBeOnTheScreen();
  });

  it('moves the workout to tomorrow, and can undo it', async () => {
    await renderWithApp(<TodayScreen />);
    await screen.findByRole('header', { name: 'Full body B' });
    await fireEvent.press(screen.getByRole('button', { name: 'Tomorrow' }));
    expect(await screen.findByText('Rest day today')).toBeOnTheScreen();
    // One Undo, on the card that replaced the workout: no toast repeating it.
    expect(screen.queryByText('Moved to tomorrow. Your streak is safe.')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(await screen.findByRole('header', { name: 'Full body B' })).toBeOnTheScreen();
  });
});
