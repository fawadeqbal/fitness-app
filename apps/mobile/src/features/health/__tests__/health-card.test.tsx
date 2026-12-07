import { HEALTH_METRICS } from '@fitness/core';
import { fireEvent, screen } from '@testing-library/react-native';

import {
  createMemoryHealthReader,
  createUnavailableHealthReader,
  type HealthReader,
} from '@/lib/health-connect';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import { HealthCard } from '../components/health-card';

const DAY = { steps: 8123, sleepSeconds: 27_120, weightKg: 72.46 };

const renderCard = async <T extends HealthReader>(health: T) => {
  await renderWithApp(<HealthCard />, createTestRepositories({ health }));
  return health;
};

describe('HealthCard', () => {
  it('shows nothing where Health Connect is missing', async () => {
    await renderCard(createUnavailableHealthReader());
    expect(screen.queryByTestId('health-consent')).toBeNull();
    expect(screen.queryByTestId('health-stats')).toBeNull();
  });

  it('explains first and asks only after Connect is tapped, then shows the day', async () => {
    const health = await renderCard(createMemoryHealthReader({ day: DAY }));
    expect(await screen.findByText(/stay on this phone/)).toBeOnTheScreen();
    expect(health.requests).toHaveLength(0);
    await fireEvent.press(screen.getByRole('button', { name: 'Connect Health Connect' }));
    expect(health.requests).toEqual([HEALTH_METRICS]);
    expect(await screen.findByLabelText('Steps today, 8,123, Goal 8,000')).toBeOnTheScreen();
    expect(screen.getByLabelText('Sleep last night, 7 h 32 min')).toBeOnTheScreen();
    expect(screen.getByLabelText('Latest weight, 72.5 kg')).toBeOnTheScreen();
  });

  it('reads only what was shared and labels the rest', async () => {
    await renderCard(createMemoryHealthReader({ granted: ['steps'], day: DAY }));
    expect(await screen.findByLabelText('Steps today, 8,123, Goal 8,000')).toBeOnTheScreen();
    expect(screen.getByLabelText('Sleep last night, Not shared')).toBeOnTheScreen();
    expect(screen.getByLabelText('Latest weight, Not shared')).toBeOnTheScreen();
  });

  it('shows an empty note when nothing has synced yet', async () => {
    await renderCard(createMemoryHealthReader({ granted: ['steps', 'sleep', 'weight'] }));
    expect(await screen.findByLabelText('Steps today, No data yet')).toBeOnTheScreen();
    expect(screen.getByText(/Nothing yet today/)).toBeOnTheScreen();
  });

  it('offers Health Connect settings when the person shares nothing', async () => {
    const health = await renderCard(createMemoryHealthReader({ grantsOnRequest: [] }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Connect Health Connect' }));
    expect(await screen.findByText(/Nothing was shared/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Open Health Connect' }));
    expect(health.settingsOpened).toBe(1);
  });

  it('shows an error with retry when reading fails', async () => {
    await renderCard(
      createMemoryHealthReader({ granted: ['steps'], day: DAY, readError: new Error('boom') }),
    );
    await fireEvent.press(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByLabelText('Steps today, 8,123, Goal 8,000')).toBeOnTheScreen();
  });

  it('points to the Play Store when Health Connect is out of date', async () => {
    const health = await renderCard(createMemoryHealthReader({ availability: 'needsUpdate' }));
    expect(await screen.findByText('Health Connect needs an update')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Open Health Connect' }));
    expect(health.settingsOpened).toBe(1);
  });

  it('offers the history on Progress once something is shared', async () => {
    const onSeeHistory = jest.fn();
    await renderWithApp(
      <HealthCard onSeeHistory={onSeeHistory} />,
      createTestRepositories({
        health: createMemoryHealthReader({ granted: ['steps'], day: DAY }),
      }),
    );
    await fireEvent.press(await screen.findByRole('button', { name: 'See history' }));
    expect(onSeeHistory).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('header', { name: 'Your body today' })).toBeOnTheScreen();
  });

  it('lets the person manage access in Health Connect', async () => {
    const health = await renderCard(createMemoryHealthReader({ granted: ['weight'], day: DAY }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Manage in Health Connect' }));
    expect(health.settingsOpened).toBe(1);
  });
});
