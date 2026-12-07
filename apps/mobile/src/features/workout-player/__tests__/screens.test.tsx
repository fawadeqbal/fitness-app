import type { WorkoutPlan } from '@fitness/core';
import { act, fireEvent, screen } from '@testing-library/react-native';

import { FULL_BODY_B, type PlanRepository } from '@/features/plan';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import { FinishScreen } from '../screens/finish-screen';
import { PlayerScreen } from '../screens/player-screen';

const mockRouter = { back: jest.fn(), replace: jest.fn() };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));
jest.mock('@/lib/keep-awake', () => ({ useKeepScreenAwake: jest.fn() }));
const mockShareText = jest.fn<Promise<void>, [string, string]>(async () => undefined);
jest.mock('@/lib/share', () => ({
  shareText: (title: string, message: string) => mockShareText(title, message),
}));

const SESSION = testUuid(1);
const T0 = Date.parse('2026-12-03T06:00:00.000Z');

beforeEach(() => {
  mockRouter.back.mockClear();
  mockRouter.replace.mockClear();
});

describe('PlayerScreen', () => {
  it('loads the plan and shows the ready state', async () => {
    // The load waits until the test releases it, so the loading state is checked deterministically.
    let finishLoad: (plan: WorkoutPlan) => void = () => undefined;
    const plans: PlanRepository = {
      getToday: jest.fn(async () => FULL_BODY_B),
      getById: jest.fn(() => new Promise<WorkoutPlan | null>((resolve) => (finishLoad = resolve))),
      getAhead: jest.fn(async () => []),
      getAgenda: async () => [],
    };
    await renderWithApp(
      <PlayerScreen planId={FULL_BODY_B.id} />,
      createTestRepositories({ plans }),
    );
    expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeOnTheScreen();
    await act(async () => finishLoad(FULL_BODY_B));
    expect(await screen.findByRole('header', { name: 'Full body B' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'End workout' }));
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it('explains when the plan no longer exists and offers a way back', async () => {
    await renderWithApp(<PlayerScreen planId="missing" />);
    expect(await screen.findByRole('header', { name: "We couldn't find that." })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Back to Today' }));
    expect(mockRouter.back).toHaveBeenCalled();
  });
});

describe('FinishScreen', () => {
  it('celebrates the session with time, sets, volume and XP', async () => {
    const repositories = createTestRepositories();
    await repositories.workoutLog.saveSession({
      id: SESSION,
      planId: FULL_BODY_B.id,
      startedAt: T0,
      finishedAt: T0 + 31 * 60_000,
    });
    for (const n of [1, 2, 3]) {
      await repositories.workoutLog.saveSet({
        id: testUuid(10 + n),
        sessionId: SESSION,
        exerciseId: 'goblet-squat',
        setNumber: n,
        kind: 'reps',
        value: 10,
        weightKg: 12,
        completedAt: T0 + n,
      });
    }
    await renderWithApp(<FinishScreen sessionId={SESSION} />, repositories);
    expect(await screen.findByRole('header', { name: 'Workout complete!' })).toBeOnTheScreen();
    expect(screen.getByLabelText('Minutes, 31')).toBeOnTheScreen();
    expect(screen.getByLabelText('Sets, 3')).toBeOnTheScreen();
    expect(screen.getByLabelText('kg lifted, 360')).toBeOnTheScreen();
    expect(screen.getByLabelText('You earned 65 experience points')).toBeOnTheScreen();
    // Today's rings; Move and Steps say there is no Health Connect data.
    expect(
      screen.getByLabelText(/^Move no data of 500 kcal, exercise \d+ of 30 minutes/),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Back to Today' }));
    expect(mockRouter.replace).toHaveBeenCalledWith('/');
  });

  it('is kind about short sessions', async () => {
    const repositories = createTestRepositories();
    await repositories.workoutLog.saveSession({
      id: SESSION,
      planId: FULL_BODY_B.id,
      startedAt: T0,
      finishedAt: null,
    });
    await renderWithApp(<FinishScreen sessionId={SESSION} />, repositories);
    expect(
      await screen.findByText('Short sessions count too. See you next time!'),
    ).toBeOnTheScreen();
  });

  it('celebrates a beaten record and makes a share card', async () => {
    const repositories = createTestRepositories();
    const EARLIER = testUuid(2);
    await repositories.workoutLog.saveSession({
      id: EARLIER,
      planId: FULL_BODY_B.id,
      startedAt: T0 - 86_400_000,
      finishedAt: T0 - 86_000_000,
    });
    await repositories.workoutLog.saveSet({
      id: testUuid(20),
      sessionId: EARLIER,
      exerciseId: 'goblet-squat',
      setNumber: 1,
      kind: 'reps',
      value: 10,
      weightKg: 10,
      completedAt: T0 - 86_300_000,
    });
    await repositories.workoutLog.saveSession({
      id: SESSION,
      planId: FULL_BODY_B.id,
      startedAt: T0,
      finishedAt: T0 + 20 * 60_000,
    });
    await repositories.workoutLog.saveSet({
      id: testUuid(21),
      sessionId: SESSION,
      exerciseId: 'goblet-squat',
      setNumber: 1,
      kind: 'reps',
      value: 8,
      weightKg: 14,
      completedAt: T0 + 1,
    });
    await renderWithApp(<FinishScreen sessionId={SESSION} />, repositories);
    expect(await screen.findByText('New personal record')).toBeOnTheScreen();
    expect(screen.getByText('Muscles worked')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Make a share card' }));
    expect(screen.getByTestId('share-panel')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Share' }));
    expect(mockShareText).toHaveBeenCalledWith('Share card', expect.stringContaining('New PR!'));
    await fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByTestId('share-panel')).toBeNull();
  });

  it('handles a missing session', async () => {
    await renderWithApp(<FinishScreen sessionId={testUuid(99)} />);
    expect(await screen.findByRole('header', { name: "We couldn't find that." })).toBeOnTheScreen();
  });
});
