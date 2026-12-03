import { screen, within } from '@testing-library/react';

import { createFakeServices, makeAnalytics } from '@/test-utils/fake-services';
import { renderWithServices } from '@/test-utils/render';

import { AnalyticsScreen } from '../index';

describe('AnalyticsScreen', () => {
  it('shows the funnel, weekly retention and feature use', async () => {
    const services = createFakeServices();
    renderWithServices(<AnalyticsScreen />, services);

    expect(
      await screen.findByText('40% of people who signed up finished three workouts.'),
    ).toBeInTheDocument();
    expect(services.analytics.load).toHaveBeenCalledWith(Date.parse('2026-12-03T12:00:00Z'), 6);
    expect(screen.getByText('640')).toBeInTheDocument();

    const cohorts = screen.getByRole('table', { name: 'Weekly retention' });
    // The empty sign-up week is left out; percentages are of each week's size.
    expect(within(cohorts).getAllByRole('row')).toHaveLength(3);
    expect(within(cohorts).getByText('80%')).toBeInTheDocument();
    expect(within(cohorts).getByText('45%')).toBeInTheDocument();
    expect(
      screen.getByText('People who used each feature in the last 7 days, out of 410 active.'),
    ).toBeInTheDocument();
  });

  it('is calm when nobody has signed up yet', async () => {
    const empty = makeAnalytics({
      funnel: { signed_up: 0, onboarded: 0, first_workout: 0, three_workouts: 0 },
      cohorts: [],
    });
    renderWithServices(<AnalyticsScreen />, createFakeServices({ analytics: empty }));
    expect(await screen.findByText('Nobody has signed up yet.')).toBeInTheDocument();
    expect(screen.getByText('No sign-up weeks to compare yet.')).toBeInTheDocument();
  });

  it('offers a retry when loading fails', async () => {
    const services = createFakeServices();
    services.analytics.load.mockRejectedValueOnce({
      kind: 'app_error',
      code: 'auth',
      messageKey: 'errors.forbidden',
    });
    const { user } = renderWithServices(<AnalyticsScreen />, services);
    expect(
      await screen.findByText('Your account does not have admin access for this.'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('640')).toBeInTheDocument();
  });
});
