import { screen, waitFor } from '@testing-library/react';

import { createFakeSiteServices, makeSiteSettings, renderWithSite } from '@/test-utils/render';

import {
  createRestSiteSettingsRepository,
  DownloadButton,
  DownloadNote,
  DownloadScreen,
} from '../index';

describe('DownloadButton', () => {
  it('shows the admin-set text and note, and links to the download page', async () => {
    renderWithSite(
      <>
        <DownloadButton locale="en" />
        <DownloadNote locale="en" />
      </>,
    );
    const link = await screen.findByRole('link', { name: 'Get the APK' });
    expect(link).toHaveAttribute('href', '/download/');
    expect(screen.getByText('Version 1.4 · 38 MB')).toBeInTheDocument();
  });

  it('falls back to the site copy in Urdu when the admin left fields empty', async () => {
    renderWithSite(
      <>
        <DownloadButton locale="ur" />
        <DownloadNote locale="ur" />
      </>,
      createFakeSiteServices({
        settings: makeSiteSettings({
          downloadLabel: { en: 'Get it', ur: '' },
          downloadNote: { en: '', ur: '' },
        }),
      }),
    );
    expect(
      await screen.findByRole('link', { name: 'اینڈرائیڈ کے لیے ڈاؤن لوڈ کریں' }),
    ).toHaveAttribute('href', '/ur/download/');
    expect(screen.getByText('اینڈرائیڈ ایپ، مفت')).toBeInTheDocument();
  });

  it('keeps the one-word label in the header', () => {
    renderWithSite(<DownloadButton locale="en" isShort />);
    expect(screen.getByRole('link', { name: 'Download' })).toBeInTheDocument();
  });
});

describe('DownloadScreen', () => {
  it('starts the admin-set download and offers a manual link', async () => {
    const services = createFakeSiteServices();
    renderWithSite(<DownloadScreen locale="en" />, services);
    expect(screen.getByRole('status')).toHaveTextContent('Getting the latest version');
    await waitFor(() =>
      expect(services.navigate).toHaveBeenCalledWith('https://downloads.example.com/pulse-1.4.apk'),
    );
    expect(services.navigate).toHaveBeenCalledTimes(1);
    expect(services.tracker.track).toHaveBeenCalledWith('download', 'en');
    expect(services.tracker.track).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('link', { name: /Download did not start/ })).toHaveAttribute(
      'href',
      'https://downloads.example.com/pulse-1.4.apk',
    );
  });

  it('uses the built-in link when the admin link cannot load', async () => {
    const services = createFakeSiteServices({
      error: new Error('offline'),
      fallback: 'https://github.com/x/y/releases/latest',
    });
    renderWithSite(<DownloadScreen locale="en" />, services);
    await waitFor(
      () =>
        expect(services.navigate).toHaveBeenCalledWith('https://github.com/x/y/releases/latest'),
      { timeout: 4000 },
    );
  });

  it('says so, with a retry, when there is nothing to download', async () => {
    const services = createFakeSiteServices({ settings: makeSiteSettings({ downloadUrl: '' }) });
    const { user } = renderWithSite(<DownloadScreen locale="en" />, services);
    expect(await screen.findByRole('alert')).toHaveTextContent('not available right now');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(services.get).toHaveBeenCalledTimes(2));
    expect(services.navigate).not.toHaveBeenCalled();
    expect(services.tracker.track).not.toHaveBeenCalled();
  });
});

/** jsdom has no Response; the repository only reads ok, status and json(). */
const fakeResponse = (status: number, body: unknown) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as unknown as Response;

describe('createRestSiteSettingsRepository', () => {
  const backend = { url: 'https://abc.supabase.co', anonKey: 'anon-key' };

  it('reads the one public row with the anon key', async () => {
    const fetchImpl = jest.fn(async () =>
      fakeResponse(200, {
        download_url: 'https://downloads.example.com/a.apk',
        download_label_en: 'Download',
        download_label_ur: '',
        download_note_en: '',
        download_note_ur: '',
        updated_at: '2026-12-01T09:00:00Z',
      }),
    );
    const settings = await createRestSiteSettingsRepository(backend, fetchImpl).get();
    expect(settings.downloadUrl).toBe('https://downloads.example.com/a.apk');
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(
      /^https:\/\/abc\.supabase\.co\/rest\/v1\/site_settings\?select=download_url%2C/,
    );
    expect(init.headers).toMatchObject({ apikey: 'anon-key', authorization: 'Bearer anon-key' });
  });

  it('fails on an HTTP error so the fallback link is used', async () => {
    const fetchImpl = jest.fn(async () => fakeResponse(503, 'nope'));
    await expect(createRestSiteSettingsRepository(backend, fetchImpl).get()).rejects.toThrow('503');
  });
});
