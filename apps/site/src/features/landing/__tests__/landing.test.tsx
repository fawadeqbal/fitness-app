import { screen, within } from '@testing-library/react';

import { renderWithSite } from '@/test-utils/render';

import { LandingScreen } from '../index';

describe('LandingScreen', () => {
  it('leads with one h1, the download button and real language links', async () => {
    renderWithSite(<LandingScreen locale="en" />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Fitness that speaks your language.' }),
    ).toBeInTheDocument();
    const languages = screen.getByRole('navigation', { name: 'Language' });
    expect(within(languages).getByRole('link', { name: 'English' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(languages).getByRole('link', { name: 'اردو' })).toHaveAttribute('href', '/ur/');
    expect(await screen.findAllByRole('link', { name: 'Get the APK' })).toHaveLength(2);
  });

  it('plays a picked exercise and can pause it', async () => {
    const { user } = renderWithSite(<LandingScreen locale="en" />);
    const picks = screen.getByRole('group', { name: 'Choose an exercise' });
    await user.click(within(picks).getByRole('button', { name: 'Lat pulldown' }));
    expect(within(picks).getByRole('button', { name: 'Lat pulldown' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const clip = screen.getByRole('img', { name: /Lat pulldown shown on the 3D anatomical body/ });
    expect(clip).toHaveAttribute('src', '/media/3d/lat.webp');
    expect(screen.getByText('Lats')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Pause Lat pulldown' }));
    expect(clip).toHaveAttribute('src', '/media/3d/lat-still.webp');
    expect(screen.getByRole('button', { name: 'Play Lat pulldown' })).toBeInTheDocument();
  });

  it('pauses the hero body on request', async () => {
    const { user } = renderWithSite(<LandingScreen locale="en" />);
    const body = screen.getByRole('img', { name: /3D anatomical body doing a squat/ });
    expect(body).toHaveAttribute('src', '/media/3d/hero.webp');
    await user.click(screen.getByRole('button', { name: 'Pause the 3D body' }));
    expect(body).toHaveAttribute('src', '/media/3d/hero-still.webp');
  });

  it('answers every FAQ and carries structured data for search engines', () => {
    const { container } = renderWithSite(<LandingScreen locale="en" />);
    expect(container.querySelectorAll('details')).toHaveLength(7);
    const jsonLd = container.querySelector('script[type="application/ld+json"]');
    expect(JSON.parse(jsonLd?.textContent ?? '{}')['@graph']).toHaveLength(4);
    expect(
      screen.getByRole('img', { name: 'QR code that opens the Pulse Peak download page' }),
    ).toBeInTheDocument();
  });

  it('renders the Urdu page from the Urdu copy', () => {
    renderWithSite(<LandingScreen locale="ur" />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('فٹنس، آپ کی زبان میں');
    expect(screen.getByText('Workouts, in your language')).toHaveAttribute('lang', 'en');
  });
});
