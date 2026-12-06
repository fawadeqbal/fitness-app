import { screen } from '@testing-library/react';

import { createFakeSiteServices, renderWithSite } from '@/test-utils/render';

import { PageShell } from '../index';

describe('PageShell', () => {
  beforeEach(() => {
    delete document.documentElement.dataset.theme;
    localStorage.clear();
  });

  it('counts one view of the page', () => {
    const services = createFakeSiteServices();
    renderWithSite(
      <PageShell locale="ur" year={2026}>
        <main id="main" />
      </PageShell>,
      services,
    );
    expect(services.tracker.track).toHaveBeenCalledTimes(1);
    expect(services.tracker.track).toHaveBeenCalledWith('view', 'ur');
  });

  it('folds the section links into a menu that opens and closes', async () => {
    const { user } = renderWithSite(
      <PageShell locale="en" year={2026}>
        <main id="main" />
      </PageShell>,
    );
    const toggle = screen.getByRole('button', { name: 'Open menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    const menu = screen.getByRole('navigation', { name: 'Menu' });
    await user.click(menu.querySelector('a[href="/#faq"]') as HTMLAnchorElement);
    expect(screen.getByRole('button', { name: 'Open menu' })).toBeInTheDocument();
  });

  it('remembers the theme the visitor picks', async () => {
    const { user } = renderWithSite(
      <PageShell locale="en" year={2026}>
        <main id="main" />
      </PageShell>,
    );
    const toggle = screen.getByRole('button', { name: 'Dark theme' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await user.click(toggle);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('pulse-site-theme')).toBe('dark');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
  });

  it('links the footer to the other language and shows the year passed in', () => {
    renderWithSite(
      <PageShell locale="ur" year={2027}>
        <main id="main" />
      </PageShell>,
    );
    expect(screen.getByText('© 2027 Pulse Peak')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'مواد پر جائیں' })).toHaveAttribute('href', '#main');
    const english = screen.getAllByRole('link', { name: 'English' });
    expect(english.some((link) => link.getAttribute('href') === '/')).toBe(true);
  });
});
