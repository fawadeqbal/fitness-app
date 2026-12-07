import type { WeeklySummary } from '@fitness/core';
import { screen } from '@testing-library/react-native';

import { renderWithApp } from '@/test-utils/render';

import { WeeklySummaryCard } from '../components/weekly-summary-card';

const totals = (workouts: number, minutes: number, sets: number) => ({
  workouts,
  minutes,
  sets,
  volumeKg: 0,
});

const summary = (overrides: Partial<WeeklySummary>): WeeklySummary => ({
  isThisWeek: false,
  week: totals(3, 95, 24),
  previous: totals(2, 60, 12),
  planned: 3,
  mood: 'planMet',
  minutesMore: 35,
  ...overrides,
});

describe('WeeklySummaryCard', () => {
  it('sums up last week with what went up', async () => {
    await renderWithApp(<WeeklySummaryCard summary={summary({})} />);
    expect(screen.getByRole('header', { name: 'Last week' })).toBeOnTheScreen();
    expect(screen.getByText(/35 more minutes than the week before/)).toBeOnTheScreen();
    expect(screen.getByText('3 of 3 workouts')).toBeOnTheScreen();
    expect(screen.getByText('95 min')).toBeOnTheScreen();
    expect(screen.getByText('24 sets')).toBeOnTheScreen();
  });

  it('never shames a lighter week', async () => {
    await renderWithApp(
      <WeeklySummaryCard
        summary={summary({
          isThisWeek: true,
          week: totals(1, 20, 0),
          mood: 'onTheBoard',
          minutesMore: 0,
        })}
      />,
    );
    expect(screen.getByRole('header', { name: 'Your week' })).toBeOnTheScreen();
    expect(screen.getByText(/Every workout counts/)).toBeOnTheScreen();
    expect(screen.queryByText(/sets/)).toBeNull();
  });

  it('calls an empty week a fresh start without numbers', async () => {
    await renderWithApp(
      <WeeklySummaryCard
        summary={summary({ week: totals(0, 0, 0), mood: 'freshStart', minutesMore: 0 })}
      />,
    );
    expect(screen.getByText(/A new week is a fresh start/)).toBeOnTheScreen();
    expect(screen.queryByText(/workouts/)).toBeNull();
  });
});
