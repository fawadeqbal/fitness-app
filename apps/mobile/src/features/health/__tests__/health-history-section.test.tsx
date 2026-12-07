import {
  HEALTH_METRICS,
  type HealthMetric,
  type HealthSample,
  type HistoryRange,
} from '@fitness/core';
import { Text } from '@fitness/ui';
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
    expect(await screen.findByTestId('health-movement')).toBeOnTheScreen();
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

  it('shows each measure once: a chart per group, no tile grid repeating them', async () => {
    await renderSection(
      createMemoryHealthReader({ granted: [...HEALTH_METRICS], history: HISTORY }),
    );
    expect(await screen.findByTestId('health-movement')).toBeOnTheScreen();
    expect(screen.getByTestId('health-sleep')).toBeOnTheScreen();
    expect(screen.getByTestId('health-heart')).toBeOnTheScreen();
    expect(screen.getByLabelText('Blood pressure, 121/79 mmHg')).toBeOnTheScreen();
    // Steps are in the highlight and the Movement chart, not again in a tile.
    expect(screen.queryByTestId('health-tile-steps')).toBeNull();
    // Weight lives in Progress → Body, merged with the log: no second Body card here.
    expect(screen.queryByTestId('health-body')).toBeNull();
    // Food from other apps is named as such, so it is not mistaken for the app's own log.
    expect(screen.getByText('Food and water from other apps')).toBeOnTheScreen();
    expect(screen.queryByTestId('health-share-more')).toBeNull();
    // Today's 9,000 steps against the 7,000 of the day before.
    expect(screen.getByTestId('health-highlight')).toHaveTextContent(
      "You're walking more than usual: 9,000 steps today, above your 7,000 average.",
    );
  });

  it('shows the range picker only once there is history to change', async () => {
    await renderWithApp(
      <HealthHistorySection range="week" rangePicker={<Text>picker</Text>} />,
      createTestRepositories({ health: createMemoryHealthReader({ history: HISTORY }) }),
    );
    expect(await screen.findByTestId('health-connect-card')).toBeOnTheScreen();
    expect(screen.queryByText('picker')).toBeNull();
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
    expect(screen.getByTestId('health-share-more')).toBeOnTheScreen();
  });

  it('says so when the range has no data at all', async () => {
    await renderSection(createMemoryHealthReader({ granted: ['steps'] }));
    expect(await screen.findByTestId('health-history-empty')).toBeOnTheScreen();
  });

  it('shows an error with retry when reading fails', async () => {
    const reader = createMemoryHealthReader({ granted: ['steps'], history: HISTORY });
    let isBroken = true;
    // Only the history read fails (a quota hit); today's live read still works.
    const flaky: HealthReader = {
      ...reader,
      readHistory: async (window, metrics) => {
        if (isBroken && window.endMs - window.startMs > DAY) throw new Error('quota');
        return reader.readHistory(window, metrics);
      },
    };
    await renderSection(flaky);
    const retry = await screen.findByRole('button', { name: 'Try again' }, { timeout: 3000 });
    isBroken = false;
    await fireEvent.press(retry);
    expect(await screen.findByTestId('health-movement')).toBeOnTheScreen();
  });

  it('draws weekly bars for 3 months', async () => {
    await renderSection(
      createMemoryHealthReader({ granted: ['steps'], history: HISTORY }),
      'quarter',
    );
    expect(await screen.findByLabelText(/Bars by week/)).toBeOnTheScreen();
  });
});
