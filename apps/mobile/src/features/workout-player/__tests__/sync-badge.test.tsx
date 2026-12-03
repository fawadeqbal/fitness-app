import { screen } from '@testing-library/react-native';

import { createTestRepositories, renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import { SyncBadge } from '../components/sync-badge';

let mockIsOnline = false;
jest.mock('@/lib/network', () => ({
  subscribeToConnectivity: (onChange: (isOnline: boolean) => void) => {
    onChange(mockIsOnline);
    return () => undefined;
  },
}));

const T0 = Date.parse('2026-12-03T06:00:00.000Z');

describe('SyncBadge', () => {
  it('tells the user, kindly, that sets are safe while offline', async () => {
    mockIsOnline = false;
    const repositories = createTestRepositories();
    await repositories.workoutLog.saveSession({
      id: testUuid(1),
      planId: 'p',
      startedAt: T0,
      finishedAt: null,
    });
    await renderWithApp(<SyncBadge />, repositories);
    expect(
      await screen.findByLabelText('No signal. Your sets are saved and will sync later.'),
    ).toBeOnTheScreen();
    expect(repositories.workoutLog.pendingCount()).toBe(1);
  });

  it('syncs as soon as the device is online', async () => {
    mockIsOnline = true;
    const repositories = createTestRepositories();
    await repositories.workoutLog.saveSession({
      id: testUuid(1),
      planId: 'p',
      startedAt: T0,
      finishedAt: null,
    });
    await renderWithApp(<SyncBadge />, repositories);
    expect(await screen.findByLabelText('All sets saved')).toBeOnTheScreen();
    expect(repositories.workoutLog.pendingCount()).toBe(0);
  });
});
