import {
  HEALTH_METRICS,
  type HealthMetric,
  type HealthSample,
  type HistoryRange,
} from '@fitness/core';
import { fireEvent, screen } from '@testing-library/react-native';

import { startOfLocalDay } from '@/lib/day';
import {
  createMemoryHealthReader,
  createUnavailableHealthReader,
  type HealthReader,
} from '@/lib/health-connect';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import { HealthHistorySection } from '../components/history/health-history-section';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const today = startOfLocalDay(Date.now());
/** One reading at midday `daysAgo` days back. */
const on = (daysAgo: number, value: number, secondary?: number): HealthSample => ({
  at: today - daysAgo * DAY + 12 * HOUR,
  value,
  ...(secondary === undefined ? {} : { secondary }),
});

const HISTORY = {
  steps: [on(0, 9000), on(1, 7000), on(8, 4000)],
  distance: [on(0, 6.4), on(1, 4.6)],
  activeCalories: [on(0, 420)],
  sleep: [on(0, 450), on(1, 390)],
  restingHeartRate: [on(0, 58), on(1, 60), on(9, 62)],
  heartRate: [on(0, 72), on(1, 75)],
  oxygenSaturation: [on(0, 97)],
  bloodPressure: [on(1, 130, 85), on(0, 121, 79)],
  weight: [on(3, 81.4), on(0, 80.9)],
  bodyFat: [on(0, 22)],
  nutrition: [on(0, 2100)],
  hydration: [on(0, 1.8)],
};

const renderSection = async <T extends HealthReader>(health: T, range: HistoryRange = 'week') => {
  await renderWithApp(<HealthHistorySection range={range} />, createTestRepositories({ health }));
  return health;
};

describe('HealthHistorySection', () => {
  it('shows nothing where Health Connect is missing', async () => {
    await renderSection(createUnavailableHealthReader());
    expect(screen.queryByTestId('health-history')).toBeNull();
  });

  it('asks to connect first, explains, and only then asks Android', async () => {
    const health = await renderSection(createMemoryHealthReader({ history: HISTORY }));
    expect(await screen.findByTestId('health-connect-card')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Connect Health Connect' }));
    expect(screen.getByRole('header', { name: "Here is what we'll read" })).toBeOnTheScreen();
    expect(health.requests).toHaveLength(0);
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    expect(health.requests).toEqual([HEALTH_METRICS]);
    expect(await screen.findByRole('header', { name: "You're connected" })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(await screen.findByTestId('health-tile-steps')).toBeOnTheScreen();
  });

  it('offers the same consent sheet to share more', async () => {
    const health = await renderSection(
      createMemoryHealthReader({ granted: ['steps'], history: { steps: HISTORY.steps } }),
    );
    await fireEvent.press(
      await screen.findByRole('button', { name: 'Share more from Health Connect' }),
    );
    expect(screen.getByRole('header', { name: "Here is what we'll read" })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Not now' }));
    expect(health.requests).toHaveLength(0);
  });

  it('summarises the week with changes on last week, in words', async () => {
    await renderSection(
      createMemoryHealthReader({ granted: [...HEALTH_METRICS], history: HISTORY }),
    );
    expect(
      await screen.findByLabelText('Steps, 8,000, +100% vs last week, a day on average, Today'),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText('Distance, 5.5 km, a day on average, Today')).toBeOnTheScreen();
    // One day of data is that day, not "a day on average".
    expect(screen.getByLabelText('Active calories, 420 kcal, today')).toBeOnTheScreen();
    expect(screen.getByLabelText('Sleep, 7 h 0 min, a night on average, Today')).toBeOnTheScreen();
    expect(
      screen.getByLabelText('Resting pulse, 59 bpm, −3 bpm vs last week, average, Today'),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText('Weight, 80.9 kg, latest, Today')).toBeOnTheScreen();
    expect(screen.getByLabelText('Blood pressure, 121/79 mmHg')).toBeOnTheScreen();
    expect(screen.getByText('Body fat 22%')).toBeOnTheScreen();
    expect(screen.queryByTestId('health-share-more')).toBeNull();
    // Today's 9,000 steps against the 7,000 of the day before.
    expect(screen.getByTestId('health-highlight')).toHaveTextContent(
      "You're walking more than usual: 9,000 steps today, above your 7,000 average.",
    );
  });

  it('switches the movement chart between measures', async () => {
    await renderSection(
      createMemoryHealthReader({ granted: [...HEALTH_METRICS], history: HISTORY }),
    );
    expect(await screen.findByLabelText(/^Steps this week: average 8,000 steps/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Distance' }));
    expect(
      await screen.findByLabelText(/^Distance this week: average 5\.5 kilometres/),
    ).toBeOnTheScreen();
  });

  it('folds charts with no data into one line and offers to share the rest', async () => {
    const granted: HealthMetric[] = ['steps', 'sleep'];
    await renderSection(createMemoryHealthReader({ granted, history: { steps: HISTORY.steps } }));
    expect(await screen.findByTestId('health-cards-empty')).toHaveTextContent('No data yet: Sleep');
    expect(screen.getByTestId('health-movement')).toBeOnTheScreen();
    expect(screen.queryByTestId('health-sleep')).toBeNull();
    expect(screen.queryByTestId('health-heart')).toBeNull();
    expect(screen.queryByTestId('health-tile-weight')).toBeNull();
    expect(screen.getByTestId('health-share-more')).toBeOnTheScreen();
  });

  it('says so when the range has no data at all', async () => {
    await renderSection(createMemoryHealthReader({ granted: ['steps'] }));
    expect(await screen.findByTestId('health-history-empty')).toBeOnTheScreen();
  });

  it('shows an error with retry when reading fails', async () => {
    const reader = createMemoryHealthReader({ granted: ['steps'], history: HISTORY });
    let hasFailed = false;
    // Only the history read fails (a quota hit); today's live read still works.
    const flaky: HealthReader = {
      ...reader,
      readHistory: async (window, metrics) => {
        if (!hasFailed && window.endMs - window.startMs > DAY) {
          hasFailed = true;
          throw new Error('quota');
        }
        return reader.readHistory(window, metrics);
      },
    };
    await renderSection(flaky);
    await fireEvent.press(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByTestId('health-tile-steps')).toBeOnTheScreen();
  });

  it('draws weekly bars for 3 months', async () => {
    await renderSection(
      createMemoryHealthReader({ granted: ['steps'], history: HISTORY }),
      'quarter',
    );
    expect(await screen.findByLabelText(/Bars by week/)).toBeOnTheScreen();
  });
});
