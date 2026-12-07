import { AppState } from 'react-native';

import { createLocalAccountRepository, createSupabaseAccountRepository } from '../account';
import { onAppForeground } from '../app-foreground';
import { createSupabaseClient } from '../supabase';

const HTTP_OK = 200;
const HTTP_NO_CONTENT = 204;
const HTTP_BAD_REQUEST = 400;

function accountWith(status: number, body: unknown) {
  const fakeFetch: typeof fetch = async () =>
    new Response(status === HTTP_NO_CONTENT ? null : JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  const memory = new Map<string, string>();
  const client = createSupabaseClient(
    { supabaseUrl: 'https://test.supabase.co', supabaseAnonKey: 'anon-key' },
    {
      fetch: fakeFetch,
      storage: {
        getItem: async (key) => memory.get(key) ?? null,
        setItem: async (key, value) => void memory.set(key, value),
        removeItem: async (key) => void memory.delete(key),
      },
    },
  );
  return createSupabaseAccountRepository(client);
}

describe('account repository', () => {
  it('deletes, or says a paid plan still renews', async () => {
    expect(await accountWith(HTTP_NO_CONTENT, null).deleteAccount()).toBe('deleted');
    const renews = { code: '55000', message: 'cancel the renewing subscription first' };
    expect(await accountWith(HTTP_BAD_REQUEST, renews).deleteAccount()).toBe('plan_renews');
    await expect(
      accountWith(HTTP_BAD_REQUEST, { code: '42501', message: 'denied' }).deleteAccount(),
    ).rejects.toMatchObject({ kind: 'app_error', code: 'validation' });
    expect(await createLocalAccountRepository().deleteAccount()).toBe('deleted');
  });

  it('reads the server copy for the export, plan included', async () => {
    const plan = { subscriptions: [{ planId: 'pro_monthly', state: 'active' }], gifts: [] };
    const copy = { profile: { display_name: 'Sara' }, coachMessages: [], plan };
    expect(await accountWith(HTTP_OK, copy).exportServerCopy()).toEqual(copy);
    // An older server answers without a plan: the export says so rather than guessing.
    expect(await accountWith(HTTP_OK, { profile: null }).exportServerCopy()).toEqual({
      profile: null,
      coachMessages: [],
      plan: null,
    });
    expect(await createLocalAccountRepository().exportServerCopy()).toBeNull();
  });
});

describe('app foreground', () => {
  it('calls back each time the app comes back to the front, until stopped', () => {
    let emit: (status: 'active' | 'background' | 'inactive') => void = () => undefined;
    const remove = jest.fn();
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, handler) => {
      emit = handler;
      return { remove };
    });
    const listener = jest.fn();
    const stop = onAppForeground(listener);
    for (const status of ['background', 'active', 'active', 'inactive', 'active'] as const) {
      emit(status);
    }
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
    expect(remove).toHaveBeenCalled();
  });
});
