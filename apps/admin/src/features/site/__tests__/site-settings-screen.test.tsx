import { screen, waitFor, within } from '@testing-library/react';

import { createFakeServices, makeSiteSettings } from '@/test-utils/fake-services';
import { renderWithServices } from '@/test-utils/render';

import { SiteSettingsScreen } from '../index';

const URL_LABEL = 'Download link';

describe('SiteSettingsScreen', () => {
  it('shows the stored link and previews the button in both languages', async () => {
    renderWithServices(<SiteSettingsScreen />, createFakeServices());
    expect(await screen.findByLabelText(URL_LABEL)).toHaveValue(
      'https://github.com/example/pulse/releases/download/v1.4.0/pulse.apk',
    );
    const preview = screen.getByRole('region', { name: 'Preview' });
    expect(within(preview).getByText('Download for Android')).toBeInTheDocument();
    expect(within(preview).getByText('Version 1.4 · 38 MB')).toBeInTheDocument();
    expect(
      within(preview).getByRole('link', { name: 'Open the download link in a new tab' }),
    ).toHaveAttribute(
      'href',
      'https://github.com/example/pulse/releases/download/v1.4.0/pulse.apk',
    );
    expect(screen.getByText('Last changed 1 Dec 2026')).toBeInTheDocument();
  });

  it('saves a new link and offers undo', async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(<SiteSettingsScreen />, services);
    const field = await screen.findByLabelText(URL_LABEL);
    await user.clear(field);
    await user.type(field, 'https://downloads.example.com/pulse-1.5.apk');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() =>
      expect(services.siteSettings.update).toHaveBeenCalledWith({
        downloadUrl: 'https://downloads.example.com/pulse-1.5.apk',
        downloadLabel: { en: 'Download for Android', ur: 'اینڈرائیڈ کے لیے ڈاؤن لوڈ کریں' },
        downloadNote: { en: 'Version 1.4 · 38 MB', ur: '' },
        updatedAt: null,
      }),
    );
    expect(await screen.findByText('Saved. The website now uses this link.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() =>
      expect(services.siteSettings.update).toHaveBeenLastCalledWith(makeSiteSettings()),
    );
  });

  it('refuses a link that is not https and a missing button text', async () => {
    const services = createFakeServices();
    const { user } = renderWithServices(<SiteSettingsScreen />, services);
    const field = await screen.findByLabelText(URL_LABEL);
    await user.clear(field);
    await user.type(field, 'http://example.com/app.apk');
    await user.clear(screen.getByLabelText('Button text (English)'));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      await screen.findByText('Use a full https:// link, for example https://example.com/app.apk'),
    ).toBeInTheDocument();
    expect(screen.getByText('Required')).toBeInTheDocument();
    expect(services.siteSettings.update).not.toHaveBeenCalled();
  });

  it('says when no link is set, so the site falls back to its built-in one', async () => {
    renderWithServices(
      <SiteSettingsScreen />,
      createFakeServices({ siteSettings: makeSiteSettings({ downloadUrl: '' }) }),
    );
    expect(
      await screen.findByText('No link set. The site uses its built-in link.'),
    ).toBeInTheDocument();
  });

  it('shows an error with a retry when the settings cannot load', async () => {
    const services = createFakeServices();
    services.siteSettings.get.mockRejectedValueOnce(new Error('offline'));
    const { user } = renderWithServices(<SiteSettingsScreen />, services);
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByLabelText(URL_LABEL)).toBeInTheDocument();
  });
});
