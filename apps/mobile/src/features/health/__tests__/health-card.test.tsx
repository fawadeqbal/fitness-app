import { HEALTH_METRICS } from '@fitness/core';
import { fireEvent, screen } from '@testing-library/react-native';

import {
  createMemoryHealthReader,
  createUnavailableHealthReader,
  type HealthReader,
} from '@/lib/health-connect';
import { startOfLocalDay } from '@/lib/day';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import { HealthCard } from '../components/health-card';

const DAY = { steps: null, sleepSeconds: 27_120, weightKg: 72.46 };
const today = startOfLocalDay(Date.now());
/** Steps come from the same live read Progress uses, never from a separate day read. */
const HISTORY = { steps: [{ at: today + 3_600_000, value: 8123 }] };

const renderCard = async <T extends HealthReader>(health: T) => {
  await renderWithApp(<HealthCard />, createTestRepositories({ health }));
  return health;
};

describe('HealthCard', () => {
  it('shows nothing where Health Connect is missing', async () => {
    await renderCard(createUnavailableHealthReader());
    expect(screen.queryByTestId('health-connect-card')).toBeNull();
    expect(screen.queryByTestId('health-stats')).toBeNull();
  });

  it('explains first and asks only after Continue, then shows the day', async () => {
    const health = await renderCard(createMemoryHealthReader({ day: DAY, history: HISTORY }));
    expect(await screen.findByText('Never uploaded or used for ads.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Connect Health Connect' }));
    expect(screen.getByRole('header', { name: "Here is what we'll read" })).toBeOnTheScreen();
    expect(
      screen.getByLabelText('Sleep: Sleep sessions. For: Sleep chart and last night on Today'),
    ).toBeOnTheScreen();
    expect(screen.getByText(/Stays on this phone/)).toBeOnTheScreen();
    expect(health.requests).toHaveLength(0);
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    expect(health.requests).toEqual([HEALTH_METRICS]);
    expect(await screen.findByRole('header', { name: "You're connected" })).toBeOnTheScreen();
    expect(screen.getByText(/16 of 16 types shared/)).toBeOnTheScreen();
    // Every type was shared, so there is nothing more to ask for.
    expect(screen.queryByRole('button', { name: 'Share more' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByTestId('health-connect-sheet')).toBeNull();
    expect(await screen.findByLabelText('Sleep last night, 7 h 32 min')).toBeOnTheScreen();
    expect(screen.getByLabelText('Latest weight, 72.5 kg')).toBeOnTheScreen();
    // Steps are on the Activity rings above; the body card does not repeat them.
    expect(screen.queryByLabelText(/^Steps today/)).toBeNull();
  });

  it('shows what was shared by category and offers to share more', async () => {
    const health = await renderCard(
      createMemoryHealthReader({
        day: DAY,
        history: HISTORY,
        grantsOnRequest: ['steps', 'distance', 'sleep'],
      }),
    );
    await fireEvent.press(await screen.findByRole('button', { name: 'Connect Health Connect' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByText(/3 of 16 types shared/)).toBeOnTheScreen();
    expect(screen.getByText('2 of 6')).toBeOnTheScreen();
    expect(screen.getByText('Shared')).toBeOnTheScreen();
    expect(screen.getAllByText('Not shared').length).toBeGreaterThan(0);
    await fireEvent.press(screen.getByRole('button', { name: 'Share more' }));
    expect(health.requests).toHaveLength(2);
  });

  it('closes without asking on Not now', async () => {
    const health = await renderCard(createMemoryHealthReader({ day: DAY, history: HISTORY }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Connect Health Connect' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Not now' }));
    expect(screen.queryByTestId('health-connect-sheet')).toBeNull();
    expect(health.requests).toHaveLength(0);
    expect(screen.getByTestId('health-connect-card')).toBeOnTheScreen();
  });

  it('offers to try again when Health Connect does not open', async () => {
    const health = await renderCard(
      createMemoryHealthReader({
        day: DAY,
        history: HISTORY,
        requestError: new Error('not started'),
      }),
    );
    await fireEvent.press(await screen.findByRole('button', { name: 'Connect Health Connect' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    expect(
      await screen.findByRole('header', { name: "We couldn't open Health Connect" }),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('header', { name: "You're connected" })).toBeOnTheScreen();
    expect(health.requests).toHaveLength(2);
  });

  it('reads only what was shared and labels the rest', async () => {
    await renderCard(createMemoryHealthReader({ granted: ['steps'], day: DAY, history: HISTORY }));
    expect(await screen.findByLabelText('Sleep last night, Not shared')).toBeOnTheScreen();
    expect(screen.getByLabelText('Latest weight, Not shared')).toBeOnTheScreen();
  });

  it('says "No data yet" on the tiles, with no extra sentence, when nothing has synced', async () => {
    await renderCard(createMemoryHealthReader({ granted: ['steps', 'sleep', 'weight'] }));
    expect(await screen.findByLabelText('Sleep last night, No data yet')).toBeOnTheScreen();
    expect(screen.queryByText(/Nothing yet today/)).toBeNull();
  });

  it('stays kind and offers Health Connect settings when nothing is shared', async () => {
    const health = await renderCard(createMemoryHealthReader({ grantsOnRequest: [] }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Connect Health Connect' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByRole('header', { name: 'Nothing shared yet' })).toBeOnTheScreen();
    expect(screen.getByText(/your plan works without it/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Open Health Connect' }));
    expect(health.settingsOpened).toBe(1);
    expect(screen.queryByTestId('health-connect-sheet')).toBeNull();
    expect(screen.getByTestId('health-connect-card')).toBeOnTheScreen();
  });

  it('shows an error with retry when reading keeps failing', async () => {
    const reader = createMemoryHealthReader({ granted: ['sleep'], day: DAY, history: HISTORY });
    let isBroken = true;
    const broken = {
      ...reader,
      readDay: async (...args: Parameters<typeof reader.readDay>) => {
        if (isBroken) throw new Error('boom');
        return reader.readDay(...args);
      },
    };
    await renderCard(broken);
    // One quick retry, then the error (Health Connect is on the phone; waiting rarely helps).
    const retry = await screen.findByRole('button', { name: 'Try again' }, { timeout: 3000 });
    isBroken = false;
    await fireEvent.press(retry);
    expect(await screen.findByTestId('health-sleep')).toBeOnTheScreen();
  });

  it('points to the Play Store when Health Connect is out of date', async () => {
    const health = await renderCard(createMemoryHealthReader({ availability: 'needsUpdate' }));
    expect(await screen.findByText('Health Connect needs an update')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Open Play Store' }));
    expect(health.settingsOpened).toBe(1);
  });

  it('offers the history on Progress once something is shared', async () => {
    const onSeeHistory = jest.fn();
    await renderWithApp(
      <HealthCard onSeeHistory={onSeeHistory} />,
      createTestRepositories({
        health: createMemoryHealthReader({ granted: ['steps'], day: DAY, history: HISTORY }),
      }),
    );
    // The tiles open it; no "See history" link or source line adds words to Today.
    expect(await screen.findByRole('header', { name: 'Your body today' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'See history' })).toBeNull();
    expect(screen.queryByText('From Health Connect')).toBeNull();
    await fireEvent.press(screen.getByTestId('health-sleep'));
    expect(onSeeHistory).toHaveBeenCalledTimes(1);
  });

  it('leaves managing access to Health settings, not Today', async () => {
    await renderCard(createMemoryHealthReader({ granted: ['weight'], day: DAY, history: HISTORY }));
    expect(await screen.findByTestId('health-weight')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Manage in Health Connect' })).toBeNull();
  });
});
