import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { startOfLocalDay } from '@/lib/day';
import { createMemoryHealthReader } from '@/lib/health-connect';
import { RepositoriesProvider } from '@/providers/repositories';
import { createTestRepositories } from '@/test-utils/render';

import { useHealthHistory } from '../hooks/use-health';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

function setup(reader: ReturnType<typeof createMemoryHealthReader>) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const repositories = createTestRepositories({ health: reader });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <RepositoriesProvider value={repositories}>{children}</RepositoriesProvider>
    </QueryClientProvider>
  );
  return wrapper;
}

describe('useHealthHistory', () => {
  const today = startOfLocalDay(Date.now());

  it('gives this week day by day with the week before for comparison', async () => {
    const reader = createMemoryHealthReader({
      granted: ['steps', 'distance'],
      history: {
        steps: [
          { at: today + 12 * HOUR, value: 8000 },
          { at: today - 9 * DAY + 12 * HOUR, value: 4000 },
        ],
        distance: [{ at: today - DAY + 12 * HOUR, value: 5.5 }],
      },
    });
    const { result } = await renderHook(() => useHealthHistory('week', ['steps', 'distance']), {
      wrapper: setup(reader),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    const steps = result.current.data?.steps;
    expect(steps?.days).toHaveLength(7);
    expect(steps?.days.at(-1)).toEqual({ dayStart: today, value: 8000, secondary: null });
    expect(steps?.summary.previousAverage).toBe(4000);
    expect(result.current.data?.distance?.summary.total).toBe(5.5);
  });

  it("shows today's live steps, never an older history read (one number on every screen)", async () => {
    const reader = createMemoryHealthReader({ granted: ['steps'] });
    const stale = { at: today + 12 * HOUR, value: 11_265 };
    const live = { at: today + 12 * HOUR, value: 11_387 };
    const twoReads = {
      ...reader,
      // The long history read lags; the short live read for today is current.
      readHistory: async (window: { startMs: number; endMs: number }) => ({
        steps: [window.endMs - window.startMs > DAY ? stale : live],
      }),
    };
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result } = await renderHook(() => useHealthHistory('week', ['steps']), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>
          <RepositoriesProvider value={createTestRepositories({ health: twoReads })}>
            {children}
          </RepositoriesProvider>
        </QueryClientProvider>
      ),
    });
    await waitFor(() => expect(result.current.data?.steps?.days.at(-1)?.value).toBe(11_387));
  });

  it('reads nothing when nothing is shared', async () => {
    const reader = createMemoryHealthReader();
    const { result } = await renderHook(() => useHealthHistory('month', []), {
      wrapper: setup(reader),
    });
    expect(result.current.fetchStatus).toBe('idle');
  });
});
