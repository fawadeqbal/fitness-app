import { onlineManager } from '@tanstack/react-query';
import { screen } from '@testing-library/react-native';

import { createTestRepositories, renderWithApp } from '@/test-utils/render';
import { testUuid } from '@/test-utils/test-ids';

import { SyncBadge } from '../components/sync-badge';

const T0 = Date.parse('2026-12-03T06:00:00.000Z');

describe('SyncBadge', () => {
  afterEach(() => onlineManager.setOnline(true));

  it('tells the user, kindly, that logs are safe while offline', async () => {
    onlineManager.setOnline(false);
    const repositories = createTestRepositories();
    await repositories.workoutLog.saveSession({
      id: testUuid(1),
      planId: 'p',
      startedAt: T0,
      finishedAt: null,
    });
    await renderWithApp(<SyncBadge />, repositories);
    expect(
      await screen.findByLabelText('No signal. Your logs are saved and will sync later.'),
    ).toBeOnTheScreen();
    expect(repositories.workoutLog.pendingCount()).toBe(1);
  });

  it('syncs as soon as the device is online', async () => {
    onlineManager.setOnline(true);
    const repositories = createTestRepositories();
    await repositories.workoutLog.saveSession({
      id: testUuid(1),
      planId: 'p',
      startedAt: T0,
      finishedAt: null,
    });
    await renderWithApp(<SyncBadge />, repositories);
    expect(await screen.findByLabelText('Everything saved')).toBeOnTheScreen();
    expect(repositories.workoutLog.pendingCount()).toBe(0);
  });
});
