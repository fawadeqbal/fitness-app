import { fireEvent, screen } from '@testing-library/react-native';

import { FULL_BODY_B } from '@/features/plan';
import { createMemoryHealthReader } from '@/lib/health-connect';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import { YourDayScreen } from '../screens/your-day-screen';

const mockPush = jest.fn();
const mockBack = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: mockBack }) }));
jest.mock('@/lib/ids', () => ({ newId: () => globalThis.crypto.randomUUID() }));
const mockNowMs = new Date().setHours(12, 0, 0, 0);
jest.mock('@/lib/clock', () => ({ MS_PER_SEC: 1000, now: () => mockNowMs }));

beforeEach(() => {
  mockPush.mockClear();
  mockBack.mockClear();
});

const pad = (n: number) => String(n).padStart(2, '0');
const todayKey = () => {
  const date = new Date(mockNowMs);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

describe('Your day (the details moved off Today)', () => {
  it('shows the rings, food and water totals and the shortcuts', async () => {
    await renderWithApp(<YourDayScreen />);
    expect(await screen.findByRole('header', { name: 'Activity' })).toBeOnTheScreen();
    expect(screen.getByLabelText(/exercise 0 of 30 minutes/)).toBeOnTheScreen();
    expect(await screen.findByLabelText('2,000 kcal left')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Add a glass (250 ml)' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: /Plan your week/ }));
    expect(mockPush).toHaveBeenCalledWith('/plan');
    await fireEvent.press(screen.getByRole('button', { name: /Log an exercise/ }));
    expect(mockPush).toHaveBeenCalledWith('/log');
    await fireEvent.press(screen.getByRole('button', { name: 'Your gym' }));
    expect(mockPush).toHaveBeenCalledWith('/gym-kit');
    await fireEvent.press(screen.getByRole('button', { name: 'Streak, level and history' }));
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/progress');
  });

  it('adds a glass with Undo on its toast', async () => {
    const repositories = createTestRepositories();
    await renderWithApp(<YourDayScreen />, repositories);
    await fireEvent.press(await screen.findByRole('button', { name: 'Add a glass (250 ml)' }));
    expect(await screen.findByText('Added 250 ml of water')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(await screen.findByText('0 / 2,500 ml')).toBeOnTheScreen();
  });

  it('counts activities ticked off today in the Move ring', async () => {
    const repositories = createTestRepositories();
    await repositories.plannedEntries.save({
      id: '90000000-0000-4000-8000-000000000001',
      day: todayKey(),
      kind: 'activity',
      name: null,
      addedAt: mockNowMs,
      activity: 'walk',
      durationMin: 25,
      doneAt: mockNowMs,
    });
    await renderWithApp(<YourDayScreen />, repositories);
    expect(await screen.findByLabelText(/25 of 30/)).toBeOnTheScreen();
  });

  it('counts exercise minutes from Health Connect in the Move ring, without double counting', async () => {
    const dayStart = new Date(mockNowMs).setHours(0, 0, 0, 0);
    const health = createMemoryHealthReader({
      granted: ['steps', 'exercise'],
      history: {
        steps: [{ at: dayStart + 12 * 3_600_000, value: 11_387 }],
        exercise: [{ at: dayStart + 12 * 3_600_000, value: 42 }],
      },
    });
    await renderWithApp(<YourDayScreen />, createTestRepositories({ health }));
    expect(await screen.findByText('42 / 30 min')).toBeOnTheScreen();
    expect(screen.getByLabelText(/steps 11,387 of 8,000/)).toBeOnTheScreen();
    expect(screen.queryByTestId('activity-connect-hint')).toBeNull();
    expect(await screen.findByTestId('health-stats')).toBeOnTheScreen();
    expect(screen.queryByLabelText(/^Steps today/)).toBeNull();
  });

  it('fills Move from active calories', async () => {
    const dayStart = new Date(mockNowMs).setHours(0, 0, 0, 0);
    const health = createMemoryHealthReader({
      granted: ['steps', 'activeCalories'],
      history: {
        steps: [{ at: dayStart + 12 * 3_600_000, value: 11_387 }],
        activeCalories: [{ at: dayStart + 12 * 3_600_000, value: 699 }],
      },
    });
    await renderWithApp(<YourDayScreen />, createTestRepositories({ health }));
    expect(await screen.findByLabelText(/^Move 699 of 500 kcal/)).toBeOnTheScreen();
  });

  it("counts a finished workout's minutes", async () => {
    const repositories = createTestRepositories();
    await repositories.workoutLog.saveSession({
      id: testUuid(1),
      planId: FULL_BODY_B.id,
      startedAt: mockNowMs - 20 * 60_000,
      finishedAt: mockNowMs,
    });
    await renderWithApp(<YourDayScreen />, repositories);
    expect(await screen.findByText('20 / 30 min')).toBeOnTheScreen();
  });

  it('goes back', async () => {
    await renderWithApp(<YourDayScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Back' }));
    expect(mockBack).toHaveBeenCalled();
  });
});
