import { screen, within } from '@testing-library/react';

import { createFakeServices, makeStats } from '@/test-utils/fake-services';
import { renderWithServices } from '@/test-utils/render';

import { summarizeDaily } from '../components/daily-summary';
import { OverviewScreen } from '../index';

describe('OverviewScreen', () => {
  it('shows the KPIs, a chart summary in words and recent admin activity', async () => {
    const services = createFakeServices({
      activity: [
        {
          id: 1,
          actorId: null,
          action: 'suspend',
          targetType: 'user',
          targetId: 'abc',
          createdAt: Date.parse('2026-12-03T09:00:00Z'),
        },
        {
          id: 3,
          actorId: null,
          action: 'paywall_on',
          targetType: 'plan_settings',
          targetId: 'paywall',
          createdAt: Date.parse('2026-12-03T09:00:00Z'),
        },
        {
          id: 2,
          actorId: null,
          action: 'custom',
          targetType: 'thing',
          targetId: 'x',
          createdAt: Date.parse('2026-12-03T09:00:00Z'),
        },
      ],
    });
    renderWithServices(<OverviewScreen />, services);

    expect(await screen.findByText('1,280')).toBeInTheDocument();
    expect(screen.getByText('Workouts this week')).toBeInTheDocument();
    expect(
      screen.getByText('320 workouts in the last 3 days, busiest on 2 Dec'),
    ).toBeInTheDocument();
    expect(services.stats.dashboard).toHaveBeenCalledWith(Date.parse('2026-12-03T12:00:00Z'), 14);
    const activity = await screen.findByRole('region', { name: 'Recent admin activity' });
    expect(within(activity).getByText('Someone suspended user abc')).toBeInTheDocument();
    expect(within(activity).getByText('Someone custom thing x')).toBeInTheDocument();
    expect(
      within(activity).getByText('Someone turned on plan setting paywall'),
    ).toBeInTheDocument();
  });

  it('says so when nobody trained, and when there is no admin activity', async () => {
    const quiet = makeStats({
      daily: [{ day: '2026-12-03', workouts: 0, activeUsers: 0, newUsers: 0 }],
    });
    renderWithServices(<OverviewScreen />, createFakeServices({ stats: quiet }));
    expect(await screen.findByText('No workouts in the last 1 days yet.')).toBeInTheDocument();
    expect(await screen.findByText('No admin changes yet.')).toBeInTheDocument();
  });

  it('offers a retry when the stats fail', async () => {
    const services = createFakeServices();
    services.stats.dashboard.mockRejectedValueOnce({
      kind: 'app_error',
      code: 'auth',
      messageKey: 'errors.forbidden',
    });
    const { user } = renderWithServices(<OverviewScreen />, services);
    expect(
      await screen.findByText('Your account does not have admin access for this.'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('1,280')).toBeInTheDocument();
  });
});

describe('summarizeDaily', () => {
  it('totals workouts and finds the busiest day', () => {
    expect(summarizeDaily(makeStats().daily)).toEqual({ total: 320, busiestDay: '2026-12-02' });
    expect(summarizeDaily([])).toEqual({ total: 0, busiestDay: null });
  });
});
