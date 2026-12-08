import { onlineManager } from '@tanstack/react-query';
import { act, fireEvent, screen, within } from '@testing-library/react-native';

import { FULL_BODY_B } from '@/features/plan';
import { createMemoryHealthReader } from '@/lib/health-connect';
import { createFakePro } from '@/test-utils/fake-pro';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import { LogWeightScreen } from '../screens/log-weight-screen';
import { ProgressScreen } from '../screens/progress-screen';

const mockPush = jest.fn();
const mockBack = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: mockBack }) }));
jest.mock('@/lib/ids', () => {
  let n = 500;
  return { newId: () => `00000000-0000-4000-8000-${String((n += 1)).padStart(12, '0')}` };
});

const DAY = 86_400_000;
// The app reads time only through lib/clock. Pin it to midday so a workout logged minutes ago
// never falls on yesterday when the suite runs just after midnight.
const mockNowMs = new Date().setHours(12, 0, 0, 0);
jest.mock('@/lib/clock', () => ({ MS_PER_SEC: 1000, now: () => mockNowMs }));
const NOW = mockNowMs;

async function withHistory(overrides: Parameters<typeof createTestRepositories>[0] = {}) {
  const repositories = createTestRepositories(overrides);
  const session = testUuid(1);
  await repositories.workoutLog.saveSession({
    id: session,
    planId: FULL_BODY_B.id,
    startedAt: NOW - 40 * 60_000,
    finishedAt: NOW - 10 * 60_000,
  });
  for (const n of [1, 2, 3]) {
    await repositories.workoutLog.saveSet({
      id: testUuid(10 + n),
      sessionId: session,
      exerciseId: 'goblet-squat',
      setNumber: n,
      kind: 'reps',
      value: 10,
      weightKg: 10 + n,
      completedAt: NOW - (40 - n) * 60_000,
    });
  }
  for (const [n, kg] of [
    [20, 82],
    [10, 81],
    [1, 80],
  ] as const) {
    await repositories.weights.save({
      id: testUuid(100 + n),
      measuredAt: NOW - n * DAY,
      weightKg: kg,
    });
  }
  return repositories;
}

describe('Progress', () => {
  it('shows level, workouts, weight trend, muscles, bests and badges from the logs', async () => {
    await renderWithApp(<ProgressScreen />, await withHistory());
    expect(await screen.findByText('1 workout')).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Level 1' })).toBeOnTheScreen();
    // The check-in and quests moved here from Today, next to the level they feed.
    expect(screen.getByText('Check in to see your readiness')).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Daily quests' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Training calendar' })).toBeOnTheScreen();
    expect(screen.getByText('1 active day in 12 weeks')).toBeOnTheScreen();
    expect(
      screen.getByRole('image', {
        name: /Training calendar for the last 12 weeks: 1 active day\./,
      }),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Workouts, 1/)).toBeOnTheScreen();
    expect(screen.getByText('81.7 kg')).toBeOnTheScreen();
    expect(screen.getByText(/-0.3 kg over 3 months/)).toBeOnTheScreen();
    expect(screen.getByLabelText(/Front view. Trained this week: Quads, Abs/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByLabelText(/Goblet squat, .*, 13 kg × 10/));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/exercise/[exerciseId]',
      params: { exerciseId: 'goblet-squat' },
    });
    expect(screen.getByLabelText('First step, Earned')).toBeOnTheScreen();
    expect(screen.getByLabelText('New record, Earned')).toBeOnTheScreen();
    expect(screen.getByLabelText('Hydrated, Locked, 0 of 3')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: '1M' }));
    expect(screen.getByText(/over 30 days/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Log weight' }));
    expect(mockPush).toHaveBeenCalledWith('/progress/weight');
  });

  it('keeps the weight chart to the Free history and points to Pro for the rest', async () => {
    await renderWithApp(<ProgressScreen />, await withHistory({ pro: createFakePro() }));
    expect(await screen.findByText(/-0.3 kg over 3 months/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: '1Y · Pro' }));
    expect(
      screen.getByText('Free shows the last 90 days of your weight. See all of it with Pro.'),
    ).toBeOnTheScreen();
    expect(screen.queryByText(/over 1 year/)).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'See Pro' }));
    expect(mockPush).toHaveBeenCalledWith('/pro');
  });

  it('is kind and useful with no history', async () => {
    await renderWithApp(<ProgressScreen />);
    expect(await screen.findByText('Your trend starts here')).toBeOnTheScreen();
    expect(screen.getByText('Finish a workout to set your first personal best.')).toBeOnTheScreen();
    expect(screen.getByLabelText(/Front view. Trained this week: nothing yet/)).toBeOnTheScreen();
  });

  it('shows one weight: the log and Health Connect weigh-ins together', async () => {
    const health = createMemoryHealthReader({
      granted: ['weight', 'bodyFat'],
      history: {
        // A scale reading today, newer than the last logged weigh-in (yesterday, 80 kg).
        weight: [{ at: NOW, value: 79 }],
        bodyFat: [{ at: NOW, value: 21.5 }],
      },
    });
    await renderWithApp(<ProgressScreen />, await withHistory({ health }));
    expect(await screen.findByText('Body fat 21.5%')).toBeOnTheScreen();
    // One Body heading, one weight card.
    expect(screen.getAllByRole('header', { name: 'Body' })).toHaveLength(1);
    expect(screen.getAllByText('Weight trend')).toHaveLength(1);
    expect(screen.getByText(/over 3 months/)).toBeOnTheScreen();
  });

  it('greets a new person without zeros or made-up advice', async () => {
    await renderWithApp(<ProgressScreen />);
    expect(await screen.findByText('Your trend starts here')).toBeOnTheScreen();
    expect(screen.queryByText(/week streak/)).toBeNull();
    expect(screen.queryByText('0 workouts')).toBeNull();
    expect(screen.queryByText(/rested the most/)).toBeNull();
  });

  it('keeps Health on screen when the workout log fails to load', async () => {
    const repositories = createTestRepositories({
      health: createMemoryHealthReader({
        granted: ['steps'],
        history: { steps: [{ at: NOW, value: 6_000 }] },
      }),
    });
    jest.spyOn(repositories.workoutLog, 'listSessionsSince').mockRejectedValue(new Error('disk'));
    await renderWithApp(<ProgressScreen />, repositories);
    expect(await screen.findByText("We couldn't load your progress.")).toBeOnTheScreen();
    expect(await screen.findByTestId('health-movement')).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Body' })).toBeOnTheScreen();
  });

  it('says when it is showing saved data offline', async () => {
    await renderWithApp(<ProgressScreen />, await withHistory());
    await screen.findByRole('header', { name: 'Training' });
    expect(screen.queryByTestId('offline-notice')).toBeNull();
    await act(async () => onlineManager.setOnline(false));
    expect(await screen.findByTestId('offline-notice')).toBeOnTheScreen();
    await act(async () => onlineManager.setOnline(true));
  });

  it('offers retry when the logs cannot load', async () => {
    const repositories = createTestRepositories();
    jest.spyOn(repositories.weights, 'list').mockRejectedValueOnce(new Error('disk'));
    await renderWithApp(<ProgressScreen />, repositories);
    expect(await screen.findByText("We couldn't load your progress.")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Your trend starts here')).toBeOnTheScreen();
  });
});

describe('Log weight', () => {
  it('starts from the last weigh-in, steps by 0.1 and 1 kg, and saves', async () => {
    const repositories = await withHistory();
    await renderWithApp(<LogWeightScreen />, repositories);
    expect(await screen.findByLabelText('Weight trend: 80.0 kg')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Less weight' }));
    await fireEvent.press(screen.getByRole('button', { name: '−1 kg' }));
    expect(screen.getByLabelText('Weight trend: 78.9 kg')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: '+1 kg' }));
    await fireEvent.press(screen.getByRole('button', { name: 'More weight' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Save weight' }));
    await screen.findByRole('button', { name: 'Save weight' });
    expect(mockBack).toHaveBeenCalled();
    expect(await repositories.weights.list()).toHaveLength(4);
  });
});

describe('Progress range', () => {
  it('puts the range in Health, the only part it changes, and keeps the pick', async () => {
    const health = createMemoryHealthReader({
      granted: ['steps'],
      history: { steps: [{ at: NOW, value: 6_000 }] },
    });
    await renderWithApp(<ProgressScreen />, await withHistory({ health }));
    expect(await screen.findByRole('header', { name: 'Training' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Body' })).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('health-history')).getByRole('radio', { name: 'Week' }),
    ).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'Month' }));
    expect(screen.getByRole('radio', { name: 'Month' })).toBeChecked();
  });
});
