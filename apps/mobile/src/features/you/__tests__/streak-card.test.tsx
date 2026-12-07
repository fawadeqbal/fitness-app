import { screen } from '@testing-library/react-native';

import { renderWithApp } from '@/test-utils/render';

import { StreakCard } from '../components/streak-card';

const weeks = [{ week: 1, sessions: 3, needed: 3, isKept: true }];

describe('StreakCard day streak', () => {
  it('shows the run of training days and the rule', async () => {
    await renderWithApp(
      <StreakCard
        streak={1}
        weeks={weeks}
        plannedPerWeek={3}
        dayStreak={{ days: 4, forgivenMissOn: null, isTrainedToday: true }}
      />,
    );
    expect(screen.getByText('4 training days in a row')).toBeOnTheScreen();
    expect(screen.getByText(/one missed day a week is forgiven/)).toBeOnTheScreen();
  });

  it('names a forgiven missed day kindly', async () => {
    await renderWithApp(
      <StreakCard
        streak={1}
        weeks={weeks}
        plannedPerWeek={3}
        // 2026-12-02 is a Wednesday.
        dayStreak={{ days: 3, forgivenMissOn: '2026-12-02', isTrainedToday: false }}
      />,
    );
    expect(screen.getByText(/You missed Wednesday, and that is okay/)).toBeOnTheScreen();
  });

  it('invites a fresh start at zero', async () => {
    await renderWithApp(
      <StreakCard
        streak={0}
        weeks={weeks}
        plannedPerWeek={3}
        dayStreak={{ days: 0, forgivenMissOn: null, isTrainedToday: false }}
      />,
    );
    expect(screen.getByText('Your next workout starts a new run.')).toBeOnTheScreen();
  });
});
