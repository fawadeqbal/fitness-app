import { createPostHogAnalytics, DEFAULT_POSTHOG_HOST, readAnalyticsConfig } from '../analytics';

describe('analytics adapter', () => {
  it('is off without a key and defaults the host', () => {
    expect(readAnalyticsConfig({})).toBeNull();
    expect(readAnalyticsConfig({ EXPO_PUBLIC_POSTHOG_KEY: 'phc_test' })).toEqual({
      apiKey: 'phc_test',
      host: DEFAULT_POSTHOG_HOST,
    });
    expect(
      readAnalyticsConfig({
        EXPO_PUBLIC_POSTHOG_KEY: 'phc_test',
        EXPO_PUBLIC_POSTHOG_HOST: 'https://eu.i.posthog.com',
      })?.host,
    ).toBe('https://eu.i.posthog.com');
  });

  it('sends a typed event to the PostHog capture endpoint', async () => {
    const fetch = jest.fn().mockResolvedValue({ ok: true, status: 200 });
    const analytics = createPostHogAnalytics({
      config: { apiKey: 'phc_test', host: 'https://eu.i.posthog.com/' },
      distinctId: 'user-1',
      clock: () => Date.parse('2026-12-07T08:00:00Z'),
      fetch,
    });
    await analytics.capture({ name: 'retention_day_reached', properties: { day: 7 } });
    expect(fetch).toHaveBeenCalledWith('https://eu.i.posthog.com/i/v0/e/', expect.anything());
    const body = JSON.parse(fetch.mock.calls[0][1].body);
    expect(body).toEqual({
      api_key: 'phc_test',
      event: 'retention_day_reached',
      distinct_id: 'user-1',
      properties: { day: 7, $lib: 'fitness-app' },
      timestamp: '2026-12-07T08:00:00.000Z',
    });
  });

  it('never throws when sending fails', async () => {
    const analytics = createPostHogAnalytics({
      config: { apiKey: 'phc_test', host: DEFAULT_POSTHOG_HOST },
      distinctId: 'user-1',
      clock: Date.now,
      fetch: jest.fn().mockRejectedValue(new Error('offline')),
    });
    await expect(
      analytics.capture({ name: 'app_opened', properties: { days_since_first_open: 0 } }),
    ).resolves.toBeUndefined();
  });
});
