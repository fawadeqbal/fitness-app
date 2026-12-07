import { fireEvent, screen } from '@testing-library/react-native';

import { createMemoryHealthReader, createUnavailableHealthReader } from '@/lib/health-connect';
import { createTestRepositories, renderWithApp } from '@/test-utils/render';

import { HealthSettingsScreen } from '../screens/health-settings-screen';

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn() }) }));

const DAY = { steps: 8123, sleepSeconds: 27_120, weightKg: 72.46 };

describe('Health Connect settings', () => {
  it('says so where Health Connect is missing', async () => {
    await renderWithApp(
      <HealthSettingsScreen />,
      createTestRepositories({ health: createUnavailableHealthReader() }),
    );
    expect(await screen.findByText(/isn't on this phone/)).toBeOnTheScreen();
    expect(screen.queryByTestId('health-settings-status')).toBeNull();
  });

  it('connects from the page, then lists what is shared by category', async () => {
    const health = createMemoryHealthReader({
      day: DAY,
      grantsOnRequest: ['steps', 'distance', 'sleep'],
    });
    await renderWithApp(<HealthSettingsScreen />, createTestRepositories({ health }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Connect Health Connect' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Done' }));
    expect(await screen.findByTestId('health-settings-status')).toBeOnTheScreen();
    expect(screen.getByText('3 of 16 shared')).toBeOnTheScreen();
    expect(screen.getByText('2 of 6')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Change what we can read' })).toBeOnTheScreen();
  });
});
