import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { createMemoryAnalytics } from '@/lib/analytics';
import { createMemoryStore } from '@/lib/key-value-store';
import { RepositoriesProvider } from '@/providers/repositories';
import { createTestRepositories } from '@/test-utils/render';

import { createRetentionRepository } from '../api/retention-repository';
import { useRetentionTracking } from '../hooks/use-retention-tracking';

function setup() {
  const analytics = createMemoryAnalytics();
  const retention = createRetentionRepository(createMemoryStore());
  const repositories = createTestRepositories({ analytics, retention });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <RepositoriesProvider value={repositories}>{children}</RepositoriesProvider>
  );
  // Each open is its own app start: await it so renders never overlap.
  const open = async (today: string) => {
    await renderHook(() => useRetentionTracking(today), { wrapper });
  };
  return { analytics, retention, open };
}

describe('retention tracking', () => {
  it('sends app_opened once a day and day 1 and 7 milestones', async () => {
    const { analytics, retention, open } = setup();
    await open('2026-12-01');
    await open('2026-12-01');
    await open('2026-12-02');
    await open('2026-12-08');
    await waitFor(() => expect(analytics.events).toHaveLength(5));
    expect(analytics.events.map((event) => event.name)).toEqual([
      'app_opened',
      'app_opened',
      'retention_day_reached',
      'app_opened',
      'retention_day_reached',
    ]);
    expect(retention.get()).toEqual({
      firstOpenedOn: '2026-12-01',
      lastOpenedOn: '2026-12-08',
      reportedDays: [1, 7],
    });
  });

  it('starts over when the saved state is unreadable', () => {
    const store = createMemoryStore();
    store.set('retention/state', '{not json');
    expect(createRetentionRepository(store).get()).toBeNull();
    store.set('retention/state', JSON.stringify({ firstOpenedOn: 'x' }));
    expect(createRetentionRepository(store).get()).toBeNull();
  });
});
