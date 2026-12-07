import { screen, waitFor, within } from '@testing-library/react';

import { makePlanSettings, makePrice } from '@/test-utils/fake-billing';
import { createFakeServices } from '@/test-utils/fake-services';
import { renderWithServices } from '@/test-utils/render';

import { PlansScreen } from '../index';

const oldMonthly = makePrice({
  id: '40000000-0000-4000-8000-000000000002',
  providerPriceId: 'price_m0',
  amount: 399,
  isActive: false,
});

describe('PlansScreen', () => {
  it('turns the paywall on with undo, and warns while nothing is on sale', async () => {
    const services = createFakeServices({ prices: [] });
    const { user } = renderWithServices(<PlansScreen />, services);
    const paywall = await screen.findByRole('switch', { name: 'Show Pro and prices in the app' });
    expect(paywall).toHaveAttribute('aria-checked', 'false');

    await user.click(paywall);
    await waitFor(() =>
      expect(services.plans.saveSettings).toHaveBeenCalledWith({ paywallEnabled: true }),
    );
    expect(
      await screen.findByText('The paywall is on. People now see Pro and its prices.'),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('No price is on sale yet, so people will see Pro but cannot buy it.'),
    ).toBeInTheDocument();
    expect(paywall).toHaveAttribute('aria-checked', 'true');

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() =>
      expect(services.plans.saveSettings).toHaveBeenLastCalledWith({ paywallEnabled: false }),
    );
  });

  it('saves what each plan gets, and refuses Pro below Free', async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(<PlansScreen />, services);
    const free = await screen.findByLabelText('Coach replies a day on Free');
    expect(screen.getByText('Last changed 1 Dec 2026')).toBeInTheDocument();
    await user.clear(free);
    await user.type(free, '60');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(
      await screen.findByText('Pro needs at least as many replies as Free'),
    ).toBeInTheDocument();
    expect(services.plans.saveSettings).not.toHaveBeenCalled();

    const pro = screen.getByLabelText('Coach replies a day on Pro');
    await user.clear(pro);
    await user.type(pro, '80');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(services.plans.saveSettings).toHaveBeenCalledWith({
        freeCoachRepliesPerDay: 60,
        proCoachRepliesPerDay: 80,
        freeHistoryDays: 90,
        trialDays: 7,
      }),
    );
    expect(
      await screen.findByText('Saved. The app picks up the new limits the next time it loads.'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() =>
      expect(services.plans.saveSettings).toHaveBeenLastCalledWith({
        freeCoachRepliesPerDay: 5,
        proCoachRepliesPerDay: 50,
        freeHistoryDays: 90,
        trialDays: 7,
      }),
    );
  });

  it('keeps every limit inside what the database allows', async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(<PlansScreen />, services);
    const trial = await screen.findByLabelText('Free trial, in days');
    await user.clear(trial);
    await user.type(trial, '45');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Use a whole number from 0 to 30')).toBeInTheDocument();
    expect(services.plans.saveSettings).not.toHaveBeenCalled();
  });

  it('stops selling a price, and undo puts it back on sale', async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(<PlansScreen />, services);
    const table = await screen.findByRole('table', { name: 'Prices' });
    expect(within(table).getByText('price_m1')).toBeInTheDocument();
    expect(within(table).getByText('On sale')).toBeInTheDocument();

    await user.click(
      within(table).getByRole('button', { name: /^Stop selling Pro monthly at PKR\s499$/ }),
    );
    await waitFor(() =>
      expect(services.plans.setPriceOnSale).toHaveBeenCalledWith(makePrice().id, false),
    );
    expect(
      await screen.findByText(/^Pro monthly at PKR\s499 is no longer on sale$/),
    ).toBeInTheDocument();
    expect(await within(table).findByText('Not on sale')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() =>
      expect(services.plans.setPriceOnSale).toHaveBeenLastCalledWith(makePrice().id, true),
    );
  });

  it('puts an older price back on sale; undo restores the one it replaced', async () => {
    const services = createFakeServices({ prices: [makePrice(), oldMonthly] });
    const { user } = renderWithServices(<PlansScreen />, services);
    const table = await screen.findByRole('table', { name: 'Prices' });
    await user.click(
      within(table).getByRole('button', { name: /^Put Pro monthly at PKR\s399 on sale$/ }),
    );
    await waitFor(() =>
      expect(services.plans.setPriceOnSale).toHaveBeenCalledWith(oldMonthly.id, true),
    );
    expect(await screen.findByText(/^Pro monthly at PKR\s399 is on sale$/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() =>
      expect(services.plans.setPriceOnSale).toHaveBeenLastCalledWith(makePrice().id, true),
    );
  });

  it('adds a price copied from the provider', async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(<PlansScreen />, services);
    await user.click(await screen.findByRole('button', { name: 'Add a price' }));
    const drawer = await screen.findByRole('dialog', { name: 'Add a price' });

    await user.selectOptions(within(drawer).getByLabelText('Plan'), 'pro_yearly');
    await user.type(within(drawer).getByLabelText('Price id from the provider'), 'price_y1');
    const amount = within(drawer).getByLabelText('Amount people pay');
    await user.type(amount, '4990.999');
    const currency = within(drawer).getByLabelText('Currency');
    await user.clear(currency);
    await user.type(currency, 'usd');
    await user.click(within(drawer).getByRole('button', { name: 'Save' }));
    expect(
      await within(drawer).findByText('Use an amount above 0, with at most 2 decimals'),
    ).toBeInTheDocument();
    expect(services.plans.addPrice).not.toHaveBeenCalled();

    await user.clear(amount);
    await user.type(amount, '49.99');
    await user.click(within(drawer).getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(services.plans.addPrice).toHaveBeenCalledWith({
        planId: 'pro_yearly',
        provider: 'stripe',
        providerPriceId: 'price_y1',
        amount: 49.99,
        currency: 'USD',
        isActive: true,
      }),
    );
    expect(await screen.findByText('Price added')).toBeInTheDocument();
    const table = await screen.findByRole('table', { name: 'Prices' });
    expect(await within(table).findByText('price_y1')).toBeInTheDocument();
  });

  it('shows the empty prices state and a retry when settings cannot load', async () => {
    const services = createFakeServices({ prices: [], planSettings: makePlanSettings() });
    services.plans.settings.mockRejectedValueOnce(new Error('offline'));
    const { user } = renderWithServices(<PlansScreen />, services);
    expect(await screen.findByText('No prices yet')).toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(
      await screen.findByRole('switch', { name: 'Show Pro and prices in the app' }),
    ).toBeInTheDocument();
  });
});
