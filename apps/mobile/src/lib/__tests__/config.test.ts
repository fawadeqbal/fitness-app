import { readBackendConfig } from '../config';

describe('readBackendConfig', () => {
  it('reads the public Supabase URL and anon key', () => {
    expect(
      readBackendConfig({
        EXPO_PUBLIC_SUPABASE_URL: 'https://abc.supabase.co',
        EXPO_PUBLIC_SUPABASE_ANON_KEY: 'anon',
      }),
    ).toEqual({ supabaseUrl: 'https://abc.supabase.co', supabaseAnonKey: 'anon' });
  });

  it('falls back to prototype mode when either value is missing or invalid', () => {
    expect(readBackendConfig({})).toBeNull();
    expect(
      readBackendConfig({
        EXPO_PUBLIC_SUPABASE_URL: 'not a url',
        EXPO_PUBLIC_SUPABASE_ANON_KEY: 'anon',
      }),
    ).toBeNull();
    expect(
      readBackendConfig({
        EXPO_PUBLIC_SUPABASE_URL: 'https://abc.supabase.co',
        EXPO_PUBLIC_SUPABASE_ANON_KEY: '',
      }),
    ).toBeNull();
  });
});
