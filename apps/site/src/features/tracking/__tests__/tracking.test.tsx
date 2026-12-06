import { render } from '@testing-library/react';
import { StrictMode } from 'react';

import { createFakeSiteServices } from '@/test-utils/render';
import { SiteServicesProvider } from '@/providers/site-services';

import { buildVisitEvent, createBeaconTracker, noopTracker, PageView, withoutBase } from '../index';

const page = (overrides: Partial<Parameters<typeof buildVisitEvent>[2]> = {}) => ({
  pathname: '/ur/',
  search: '',
  host: 'pulsepeak.app',
  referrer: '',
  ...overrides,
});

describe('buildVisitEvent', () => {
  it('keeps only the referring origin, never its path or query', () => {
    const event = buildVisitEvent(
      'view',
      'ur',
      page({ referrer: 'https://www.google.com/search?q=fitness+app' }),
    );
    expect(event).toEqual({
      kind: 'view',
      path: '/ur/',
      locale: 'ur',
      referrer: 'https://www.google.com',
      utm: { source: null, medium: null, campaign: null },
    });
  });

  it('drops our own site as a referrer', () => {
    const event = buildVisitEvent('view', 'en', page({ referrer: 'https://pulsepeak.app/ur/' }));
    expect(event.referrer).toBe('');
  });

  it('reads campaign tags from the address', () => {
    const event = buildVisitEvent(
      'view',
      'en',
      page({ search: '?utm_source=instagram&utm_medium=%20story%20&utm_campaign=launch&x=1' }),
    );
    expect(event.utm).toEqual({ source: 'instagram', medium: 'story', campaign: 'launch' });
  });

  it('cleans the path to what the server accepts', () => {
    expect(buildVisitEvent('download', 'en', page({ pathname: '/Download/index.html' })).path).toBe(
      '/download/',
    );
    expect(buildVisitEvent('view', 'en', page({ pathname: '/caf%C3%A9.x' })).path).toBe(
      '/cafc3a9x',
    );
  });
});

describe('withoutBase', () => {
  it('drops the GitHub Pages base path so pages count the same anywhere', () => {
    expect(withoutBase('/fitness-app/ur/', '/fitness-app')).toBe('/ur/');
    expect(withoutBase('/fitness-app', '/fitness-app')).toBe('/');
    expect(withoutBase('/ur/', '')).toBe('/ur/');
  });
});

describe('createBeaconTracker', () => {
  const backend = { url: 'https://abc.supabase.co', anonKey: 'anon-key' };

  it('posts a small text body that survives leaving the page', () => {
    const fetchImpl = jest.fn(async () => ({}) as Response);
    const tracker = createBeaconTracker(backend, {
      fetch: fetchImpl,
      page: () => page({ pathname: '/download/' }),
    });
    tracker.track('download', 'en');
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://abc.supabase.co/functions/v1/track');
    expect(init).toMatchObject({ method: 'POST', keepalive: true, credentials: 'omit' });
    expect(init.headers).toEqual({ 'content-type': 'text/plain;charset=UTF-8' });
    // No auth header: a "simple" request, so the browser sends no preflight.
    expect(JSON.parse(String(init.body))).toMatchObject({ kind: 'download', path: '/download/' });
  });

  it('never throws when the network fails', async () => {
    const fetchImpl = jest.fn(() => Promise.reject(new Error('offline')));
    const tracker = createBeaconTracker(backend, { fetch: fetchImpl, page: () => page() });
    expect(() => tracker.track('view', 'en')).not.toThrow();
    await Promise.resolve();
    expect(() => noopTracker.track('view', 'en')).not.toThrow();
  });
});

describe('PageView', () => {
  it('counts one view, even when React runs effects twice in development', () => {
    const services = createFakeSiteServices();
    const { container } = render(
      <StrictMode>
        <SiteServicesProvider value={services}>
          <PageView locale="en" />
        </SiteServicesProvider>
      </StrictMode>,
    );
    expect(container).toBeEmptyDOMElement();
    expect(services.tracker.track).toHaveBeenCalledTimes(1);
    expect(services.tracker.track).toHaveBeenCalledWith('view', 'en');
  });
});
