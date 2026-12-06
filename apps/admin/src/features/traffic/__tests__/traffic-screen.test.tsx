import { screen, waitFor, within } from '@testing-library/react';

import { createFakeServices, makeTraffic, NOW } from '@/test-utils/fake-services';
import { renderWithServices } from '@/test-utils/render';

import { bucketDays, summarizeVisitors } from '../components/daily-buckets';
import { TrafficScreen } from '../index';

describe('TrafficScreen', () => {
  it('shows visitors, the funnel and where they came from', async () => {
    const services = createFakeServices();
    renderWithServices(<TrafficScreen />, services);

    expect(await screen.findByText('20% of visitors downloaded the app.')).toBeInTheDocument();
    expect(services.traffic.load).toHaveBeenCalledWith(NOW, 30);
    expect(screen.getByText('1,840')).toBeInTheDocument();
    expect(
      screen.getByText('620 visitors in the last 7 days. Busiest day: 2 Dec.'),
    ).toBeInTheDocument();

    const countries = screen.getByRole('table', { name: 'Countries' });
    expect(within(countries).getByText('Pakistan')).toBeInTheDocument();
    expect(within(countries).getByText('Unknown')).toBeInTheDocument();
    expect(within(countries).getByText('77%')).toBeInTheDocument();

    const sources = screen.getByRole('table', { name: 'How they found the site' });
    expect(within(sources).getByText('Search engines')).toBeInTheDocument();
    const campaigns = screen.getByRole('table', { name: 'Campaign links' });
    expect(within(campaigns).getByText('instagram / story')).toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'Language' })).toHaveTextContent('Urdu');
    expect(screen.getByText(/never stored/)).toBeInTheDocument();
  });

  it('reloads for another period', async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(<TrafficScreen />, services);
    await screen.findByText('20% of visitors downloaded the app.');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Period' }), 'Last 90 days');
    await waitFor(() => expect(services.traffic.load).toHaveBeenLastCalledWith(NOW, 90));
  });

  it('is calm before anyone has visited', async () => {
    const empty = makeTraffic({
      totals: { views: 0, visitors: 0, downloads: 0, downloaders: 0, signups: 0 },
    });
    renderWithServices(<TrafficScreen />, createFakeServices({ traffic: empty }));
    expect(await screen.findByText('No visits in this period yet.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('shows a short hint when no campaign links were used', async () => {
    renderWithServices(
      <TrafficScreen />,
      createFakeServices({ traffic: makeTraffic({ campaigns: [] }) }),
    );
    expect(await screen.findByText(/No campaign links yet/)).toBeInTheDocument();
  });

  it('offers a retry when loading fails', async () => {
    const services = createFakeServices();
    services.traffic.load.mockRejectedValueOnce({
      kind: 'app_error',
      code: 'auth',
      messageKey: 'errors.forbidden',
    });
    const { user } = renderWithServices(<TrafficScreen />, services);
    expect(
      await screen.findByText('Your account does not have admin access for this.'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('1,840')).toBeInTheDocument();
  });
});

describe('daily buckets', () => {
  const day = (iso: string, visitors: number) => ({
    day: iso,
    views: visitors,
    visitors,
    downloads: 0,
    signups: 0,
  });

  it('keeps short periods daily and groups long ones', () => {
    const week = ['01', '02', '03', '04', '05', '06', '07'].map((d, i) => day(`2026-12-${d}`, i));
    expect(bucketDays(week, 14)).toHaveLength(7);
    const ninety = Array.from({ length: 90 }, (_, i) =>
      day(`2026-09-${String(i).padStart(2, '0')}`, 1),
    );
    const buckets = bucketDays(ninety, 14);
    expect(buckets.length).toBeLessThanOrEqual(14);
    expect(buckets.reduce((sum, bucket) => sum + bucket.visitors, 0)).toBe(90);
  });

  it('finds the busiest day, or none', () => {
    expect(summarizeVisitors([day('2026-12-01', 2), day('2026-12-02', 5)])).toEqual({
      visitors: 7,
      busiestDay: '2026-12-02',
    });
    expect(summarizeVisitors([day('2026-12-01', 0)]).busiestDay).toBeNull();
  });
});
