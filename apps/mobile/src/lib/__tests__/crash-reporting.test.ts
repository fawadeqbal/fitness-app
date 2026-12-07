import * as Sentry from '@sentry/react-native';
import type { ErrorEvent } from '@sentry/react-native';

import { scrubBreadcrumb, scrubCrashEvent } from '../crash-event-scrubber';
import { captureError, initCrashReporting, readSentryDsn } from '../crash-reporting';

const DSN = 'https://public@o1.ingest.sentry.io/1';

describe('crash event scrubber', () => {
  const event: ErrorEvent = {
    type: undefined,
    exception: { values: [{ type: 'TypeError', value: 'x is undefined' }] },
    user: { id: 'u1', email: 'person@example.com' },
    request: { url: 'https://api.example.com/rest/v1/weights?value=82.5' },
    extra: { weightKg: 82.5 },
    contexts: {
      os: { name: 'Android' },
      state: { state: { type: 'zustand', value: { meal: 'biryani' } } },
    },
    breadcrumbs: [
      { category: 'navigation', data: { from: '/log/weight?kg=82' } },
      { category: 'console', message: 'weight 82.5' },
      { category: 'xhr', data: { url: 'https://api.example.com' } },
      { category: 'touch', message: 'Save 82.5 kg' },
    ],
  };

  it('keeps the error and device facts and removes personal data', () => {
    const scrubbed = scrubCrashEvent(event);
    expect(scrubbed.exception).toEqual(event.exception);
    expect(scrubbed.contexts).toEqual({ os: { name: 'Android' } });
    expect(scrubbed).not.toHaveProperty('user');
    expect(scrubbed).not.toHaveProperty('request');
    expect(scrubbed).not.toHaveProperty('extra');
    expect(scrubbed.breadcrumbs).toEqual([{ category: 'navigation' }]);
    expect(JSON.stringify(scrubbed)).not.toMatch(/82|biryani|example\.com/);
  });

  it('drops breadcrumbs that could carry values', () => {
    expect(scrubBreadcrumb({ category: 'console', message: 'kg 82' })).toBeNull();
    expect(scrubBreadcrumb({ message: 'no category' })).toBeNull();
    expect(scrubBreadcrumb({ category: 'app.lifecycle', message: 'background' })).toEqual({
      category: 'app.lifecycle',
      message: 'background',
    });
  });
});

describe('crash reporting adapter', () => {
  it('reads only a valid DSN', () => {
    expect(readSentryDsn({ EXPO_PUBLIC_SENTRY_DSN: DSN })).toBe(DSN);
    expect(readSentryDsn({ EXPO_PUBLIC_SENTRY_DSN: '' })).toBeNull();
    expect(readSentryDsn({})).toBeNull();
  });

  it('stays off without a DSN, then sends scrubbed errors once started', () => {
    initCrashReporting(null);
    captureError(new Error('ignored'));
    expect(Sentry.init).not.toHaveBeenCalled();
    expect(Sentry.captureException).not.toHaveBeenCalled();

    initCrashReporting(DSN);
    initCrashReporting(DSN);
    expect(Sentry.init).toHaveBeenCalledTimes(1);
    expect(Sentry.init).toHaveBeenCalledWith(
      expect.objectContaining({
        dsn: DSN,
        sendDefaultPii: false,
        attachScreenshot: false,
        attachViewHierarchy: false,
        beforeSend: scrubCrashEvent,
      }),
    );
    const error = new Error('boom');
    captureError(error);
    expect(Sentry.captureException).toHaveBeenCalledWith(error);
  });
});
