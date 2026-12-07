import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { createMemoryNotifier } from '@/lib/notifications';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import { ChallengesCard } from '../components/challenges-card';
import { ChallengesScreen } from '../screens/challenges-screen';
import { RemindersScreen } from '../screens/reminders-screen';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, back: jest.fn() }) }));
jest.mock('@/lib/ids', () => {
  let n = 100;
  return { newId: () => `00000000-0000-4000-8000-${String((n += 1)).padStart(12, '0')}` };
});

describe('Challenges', () => {
  it('joins a challenge, shows progress, and leaving can be undone', async () => {
    const repositories = createTestRepositories();
    await renderWithApp(<ChallengesScreen />, repositories);
    expect(await screen.findByText('Three-workout week')).toBeOnTheScreen();
    const [first] = screen.getAllByRole('button', { name: 'Join' });
    if (!first) throw new Error('no button');
    await fireEvent.press(first);
    expect(await screen.findByText('You joined Three-workout week')).toBeOnTheScreen();
    expect(await screen.findByLabelText('Three-workout week: 0 of 3 workouts')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Leave' }));
    expect(await screen.findByText('You left Three-workout week')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(await screen.findByRole('button', { name: 'Leave' })).toBeOnTheScreen();
    expect(await repositories.challengeJoins.list()).toHaveLength(1);
  });

  it('shows an empty state when there are none, and the Today card nudges to join', async () => {
    const challenges = { listPublished: async () => [] };
    await renderWithApp(<ChallengesScreen />, createTestRepositories({ challenges }));
    expect(
      await screen.findByRole('header', { name: 'No challenges right now' }),
    ).toBeOnTheScreen();
    await renderWithApp(<ChallengesCard />);
    expect(await screen.findByText('Join a challenge for a little extra push.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'See challenges' }));
    expect(mockPush).toHaveBeenCalledWith('/challenges');
  });

  it('offers retry when challenges cannot load', async () => {
    const challenges = {
      listPublished: jest.fn().mockRejectedValueOnce(new Error('x')).mockResolvedValue([]),
    };
    await renderWithApp(<ChallengesScreen />, createTestRepositories({ challenges }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Try again' }));
    expect(
      await screen.findByRole('header', { name: 'No challenges right now' }),
    ).toBeOnTheScreen();
  });
});

describe('Reminders', () => {
  it('asks permission in context, schedules at most two a day, and moves times', async () => {
    const notifier = createMemoryNotifier();
    await renderWithApp(<RemindersScreen />, createTestRepositories({ notifier }));
    await fireEvent.press(await screen.findByRole('switch', { name: 'Workout' }));
    await fireEvent.press(screen.getByRole('switch', { name: 'Water' }));
    expect(await screen.findByText(/two reminders a day/)).toBeOnTheScreen();
    expect(screen.getByRole('switch', { name: 'Log meals' })).toBeDisabled();
    await waitFor(() =>
      expect(notifier.scheduled.map((n) => [n.title, n.hour])).toEqual([
        ['Water break', 11],
        ['Time to move', 18],
      ]),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Later (Water)' }));
    await waitFor(() => expect(notifier.scheduled[0]).toMatchObject({ hour: 11, minute: 15 }));
    await fireEvent.press(screen.getByRole('button', { name: 'Earlier (Workout)' }));
    await fireEvent.press(screen.getByRole('switch', { name: 'Water' }));
    await waitFor(() =>
      expect(notifier.scheduled).toEqual([expect.objectContaining({ hour: 17, minute: 45 })]),
    );
  });

  it('explains kindly when notifications are blocked', async () => {
    const notifier = createMemoryNotifier(false);
    await renderWithApp(<RemindersScreen />, createTestRepositories({ notifier }));
    await fireEvent.press(await screen.findByRole('switch', { name: 'Workout' }));
    expect(await screen.findByText(/Notifications are off for this app/)).toBeOnTheScreen();
    expect(notifier.scheduled).toEqual([]);
  });

  it('moves the workout nudge to half an hour before the usual training time', async () => {
    const notifier = createMemoryNotifier();
    const base = createTestRepositories({ notifier });
    // A slow settings read: a refetch that started before a change must not undo it.
    const SLOW_READ_MS = 120;
    const repositories = {
      ...base,
      reminders: {
        ...base.reminders,
        get: async () => {
          const settings = await base.reminders.get();
          await new Promise((resolve) => setTimeout(resolve, SLOW_READ_MS));
          return settings;
        },
      },
    };
    const DAY = 86_400_000;
    for (const daysAgo of [1, 2, 3]) {
      const start = new Date(Date.now() - daysAgo * DAY);
      start.setHours(7, 0, 0, 0);
      await repositories.workoutLog.saveSession({
        id: `00000000-0000-4000-8000-00000000090${daysAgo}`,
        planId: 'starter',
        startedAt: start.getTime(),
        finishedAt: start.getTime() + 30 * 60_000,
      });
    }
    await renderWithApp(<RemindersScreen />, repositories);
    expect(await screen.findByText(/You usually start around 7:00/)).toBeOnTheScreen();
    await fireEvent.press(await screen.findByRole('switch', { name: 'Workout' }));
    await waitFor(() =>
      expect(notifier.scheduled).toEqual([expect.objectContaining({ hour: 6, minute: 30 })]),
    );
    // Picking a time by hand stops following the habit, from the time shown.
    await fireEvent.press(screen.getByRole('button', { name: 'Later (Workout)' }));
    await waitFor(() =>
      expect(notifier.scheduled).toEqual([expect.objectContaining({ hour: 6, minute: 45 })]),
    );
    // The switch follows the saved settings once they are read back, so wait for it.
    await waitFor(() =>
      expect(
        screen.getByRole('switch', { name: 'Match my usual training time' }),
      ).not.toBeChecked(),
    );
  });
});
