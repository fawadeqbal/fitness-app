import { screen, waitFor, within } from '@testing-library/react';

import { createFakeServices } from '@/test-utils/fake-services';
import { renderWithServices } from '@/test-utils/render';

import { AdminShell, isCurrent, useLocaleStore } from '../index';

jest.mock('next/navigation', () => ({ usePathname: () => '/users/' }));

describe('AdminShell', () => {
  afterEach(() => useLocaleStore.setState({ locale: 'en' }));

  it('marks the current section and switches the whole panel to Urdu, right to left', async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(
      <AdminShell>
        <p>content</p>
      </AdminShell>,
      services,
    );
    const nav = (await screen.findAllByRole('navigation', { name: 'Admin' }))[0];
    if (!nav) throw new Error('no nav');
    expect(within(nav).getByRole('link', { name: 'Users' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('link', { name: 'Overview' })).not.toHaveAttribute('aria-current');
    expect(within(nav).getByRole('link', { name: 'Subscriptions' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/subscriptions\/?$/),
    );
    expect(within(nav).getByRole('link', { name: 'Plans and pricing' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/plans\/?$/),
    );

    await user.selectOptions(screen.getAllByLabelText('App language')[0] as HTMLElement, 'ur');
    await waitFor(() => expect(document.documentElement).toHaveAttribute('dir', 'rtl'));
    expect(document.documentElement).toHaveAttribute('lang', 'ur');
  });

  it('opens the menu drawer on small screens and signs out', async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(
      <AdminShell>
        <p>content</p>
      </AdminShell>,
      services,
    );
    await user.click(await screen.findByRole('button', { name: 'Open menu' }));
    const drawer = await screen.findByRole('dialog', { name: 'Admin' });
    await user.click(within(drawer).getByRole('button', { name: 'Sign out' }));
    await waitFor(() => expect(services.auth.signOut).toHaveBeenCalled());
  });
});

describe('isCurrent', () => {
  it('matches a section and its children, and the overview only exactly', () => {
    expect(isCurrent('/', '/')).toBe(true);
    expect(isCurrent('/', '/users/')).toBe(false);
    expect(isCurrent('/users/', '/users/')).toBe(true);
  });
});
