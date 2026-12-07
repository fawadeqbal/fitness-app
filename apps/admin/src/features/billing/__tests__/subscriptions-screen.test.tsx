import { screen, waitFor, within } from '@testing-library/react';

import {
  AYESHA_ID,
  makePersonPlan,
  makeSubscriber,
  makeSubscriptionStats,
  NEW_GIFT_ID,
} from '@/test-utils/fake-billing';
import { createFakeServices } from '@/test-utils/fake-services';
import { renderWithServices } from '@/test-utils/render';

import { SubscriptionsScreen } from '../index';

const bilal = makeSubscriber({
  userId: '00000000-0000-4000-8000-00000000000b',
  email: 'bilal@example.test',
  displayName: null,
  provider: null,
  planId: null,
  state: null,
  periodEndsAt: null,
  giftEndsAt: Date.parse('2026-12-20T10:00:00Z'),
});

/** A stat card is its label and its value; find the card by the label paragraph. */
const statCard = (label: string) => {
  const card = screen.getByText(label, { selector: 'p' }).parentElement?.parentElement;
  if (!card) throw new Error(`no stat card ${label}`);
  return card;
};

async function openAyesha(services = createFakeServices()) {
  const rendered = renderWithServices(<SubscriptionsScreen />, services);
  await rendered.user.click(
    await screen.findByRole('button', { name: 'Open ayesha@example.test' }),
  );
  const drawer = await screen.findByRole('dialog', { name: 'Ayesha' });
  await within(drawer).findByText('Pro monthly');
  return { ...rendered, drawer, services };
}

describe('SubscriptionsScreen', () => {
  it('shows the counts and revenue, and who has which plan', async () => {
    const services = createFakeServices({ subscribers: [makeSubscriber(), bilal] });
    renderWithServices(<SubscriptionsScreen />, services);

    const table = await screen.findByRole('table', { name: 'Subscriptions' });
    expect(statCard('Paying')).toHaveTextContent('12');
    expect(statCard('Payment problems')).toHaveTextContent('2');
    expect(statCard('Revenue, last 30 days')).toHaveTextContent(/PKR\s5,988 · US\$49\.00/);
    expect(services.subscriptions.stats).toHaveBeenCalledWith(Date.parse('2026-12-03T12:00:00Z'));

    const [, ayesha, gifted] = within(table).getAllByRole('row');
    if (!ayesha || !gifted) throw new Error('rows missing');
    expect(ayesha).toHaveTextContent('Pro monthly');
    expect(ayesha).toHaveTextContent('Active');
    expect(ayesha).toHaveTextContent('Renews 1 Jan 2027');
    expect(ayesha).toHaveTextContent('Stripe');
    expect(gifted).toHaveTextContent('No name yet');
    expect(gifted).toHaveTextContent('Gift until 20 Dec 2026');
  });

  it('says when nothing came in yet', async () => {
    renderWithServices(
      <SubscriptionsScreen />,
      createFakeServices({ subscriptionStats: makeSubscriptionStats({ revenue30d: [] }) }),
    );
    await screen.findByRole('table', { name: 'Subscriptions' });
    expect(statCard('Revenue, last 30 days')).toHaveTextContent('None yet');
  });

  it('filters by status and searches, starting from the first page', async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(<SubscriptionsScreen />, services);
    await screen.findByRole('table', { name: 'Subscriptions' });

    await user.click(screen.getByRole('radio', { name: 'Payment problems' }));
    await waitFor(() =>
      expect(services.subscriptions.list).toHaveBeenLastCalledWith({
        filter: 'problems',
        search: '',
        page: 0,
        pageSize: 25,
      }),
    );
    await user.type(screen.getByRole('searchbox', { name: 'Search by email or name' }), 'nobody');
    expect(await screen.findByText('No one matches')).toBeInTheDocument();
    expect(services.subscriptions.list).toHaveBeenLastCalledWith({
      filter: 'problems',
      search: 'nobody',
      page: 0,
      pageSize: 25,
    });
  });

  it('shows the empty state before anyone subscribes', async () => {
    renderWithServices(<SubscriptionsScreen />, createFakeServices({ subscribers: [] }));
    expect(await screen.findByText('No subscribers yet')).toBeInTheDocument();
  });

  it('offers a retry when the list cannot load', async () => {
    const services = createFakeServices();
    services.subscriptions.list.mockRejectedValueOnce(new Error('offline'));
    const { user } = renderWithServices(<SubscriptionsScreen />, services);
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('table', { name: 'Subscriptions' })).toBeInTheDocument();
  });

  it("shows a person's subscriptions, gifts and money history", async () => {
    const { drawer, services } = await openAyesha();
    expect(services.subscriptions.personPlan).toHaveBeenCalledWith(AYESHA_ID);
    expect(within(drawer).getByText('Has Pro')).toBeInTheDocument();
    expect(within(drawer).getByText('Renews 1 Jan 2027')).toBeInTheDocument();
    expect(within(drawer).getByText('Switches to Pro yearly on 1 Jan 2027')).toBeInTheDocument();
    expect(within(drawer).getByText('Stripe id: sub_1Q2w3E')).toBeInTheDocument();
    expect(within(drawer).getByText('Beta tester')).toBeInTheDocument();
    expect(within(drawer).getByText('Given by admin@example.test')).toBeInTheDocument();
    expect(within(drawer).getByText('Refund')).toBeInTheDocument();
    expect(within(drawer).getByText(/-PKR\s499/)).toBeInTheDocument();
    expect(within(drawer).getByText('First payment')).toBeInTheDocument();
    expect(within(drawer).getByText('Test')).toBeInTheDocument();
  });

  it('gifts Pro with a reason, and undo ends that gift', async () => {
    const { drawer, services, user } = await openAyesha();
    const days = within(drawer).getByLabelText('Days');
    await user.clear(days);
    await user.type(days, '14');
    await user.type(
      within(drawer).getByLabelText('Reason for the gift (only admins see this)'),
      'Sorry about the outage',
    );
    await user.click(within(drawer).getByRole('button', { name: 'Gift Pro' }));

    await waitFor(() =>
      expect(services.subscriptions.giftPro).toHaveBeenCalledWith(
        AYESHA_ID,
        14,
        'Sorry about the outage',
      ),
    );
    expect(await screen.findByText('Pro gifted for 14 days')).toBeInTheDocument();
    expect(await within(drawer).findByText('Sorry about the outage')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() =>
      expect(services.subscriptions.setGiftEnded).toHaveBeenCalledWith(NEW_GIFT_ID, true),
    );
  });

  it('refuses a gift without a reason or with too many days', async () => {
    const { drawer, services, user } = await openAyesha();
    const days = within(drawer).getByLabelText('Days');
    await user.clear(days);
    await user.type(days, '400');
    await user.click(within(drawer).getByRole('button', { name: 'Gift Pro' }));
    expect(await within(drawer).findByText('Use a whole number from 1 to 366')).toBeInTheDocument();
    expect(within(drawer).getByText('Required')).toBeInTheDocument();
    expect(services.subscriptions.giftPro).not.toHaveBeenCalled();
  });

  it('ends a running gift early, and undo restores it', async () => {
    const { drawer, services, user } = await openAyesha();
    await user.click(
      within(drawer).getByRole('button', { name: 'End the gift from 2 Dec 2026 to 9 Dec 2026' }),
    );
    await waitFor(() =>
      expect(services.subscriptions.setGiftEnded).toHaveBeenCalledWith(
        makePersonPlan().gifts[0]?.id,
        true,
      ),
    );
    expect(await screen.findByText('Gift ended')).toBeInTheDocument();
    expect(await within(drawer).findByText('Ended early on 3 Dec 2026')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() =>
      expect(services.subscriptions.setGiftEnded).toHaveBeenLastCalledWith(
        makePersonPlan().gifts[0]?.id,
        false,
      ),
    );
  });
});
