import { readBackendConfig } from '../config';
import { formatDate, formatIsoDay, formatMoney, formatNumber } from '../format';
import { toAppError } from '../supabase-errors';

describe('toAppError', () => {
  it.each([
    [{ message: 'TypeError: Failed to fetch' }, 'network', 'errors.network'],
    [{ message: 'JWT expired', status: 401 }, 'auth', 'errors.auth'],
    [{ message: 'admin only', code: '42501' }, 'auth', 'errors.forbidden'],
    [{ message: 'duplicate key', code: '23505' }, 'validation', 'errors.conflict'],
    [{ message: 'check violation', code: '23514' }, 'validation', 'errors.validation'],
    [{ message: 'no rows', code: 'PGRST116' }, 'not_found', 'errors.notFound'],
    [{ message: 'no such gift', code: 'P0002' }, 'not_found', 'errors.notFound'],
    [
      { message: 'cancel the renewing subscription first', code: '55000' },
      'validation',
      'errors.renewing',
    ],
    [{ message: 'slow down', status: 429 }, 'quota', 'errors.unknown'],
    [{ message: 'boom' }, 'unknown', 'errors.unknown'],
  ])('maps %o to %s', (error, code, messageKey) => {
    expect(toAppError(error)).toMatchObject({ kind: 'app_error', code, messageKey });
  });
});

describe('readBackendConfig', () => {
  it('needs both a URL and an anon key', () => {
    expect(readBackendConfig({})).toBeNull();
    expect(
      readBackendConfig({
        NEXT_PUBLIC_SUPABASE_URL: 'not a url',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'k',
      }),
    ).toBeNull();
    expect(
      readBackendConfig({
        NEXT_PUBLIC_SUPABASE_URL: 'https://abc.supabase.co',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'k',
      }),
    ).toEqual({ supabaseUrl: 'https://abc.supabase.co', supabaseAnonKey: 'k' });
  });
});

describe('format', () => {
  it('keeps Western digits in both languages', () => {
    expect(formatNumber(1280, 'en')).toBe('1,280');
    expect(formatNumber(1280, 'ur')).toMatch(/1.?280/);
    expect(formatIsoDay('2026-12-03', 'en')).toBe('3 Dec');
    expect(formatDate(Date.parse('2026-12-03T12:00:00Z'), 'en')).toBe('3 Dec 2026');
    // Rupees show whole amounts (no paisa); dollars show cents.
    expect(formatMoney(499, 'PKR', 'en')).toMatch(/^PKR\s499$/);
    expect(formatMoney(-4.5, 'USD', 'ur')).toMatch(/4\.50/);
  });
});
