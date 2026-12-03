import { createSupabaseClient } from '@/lib/supabase';
import { testUuid } from '@/test-utils/test-ids';

import { createSupabaseWorkoutGateway } from '../api/supabase-gateway';

const HTTP_OK = 200;
const HTTP_CREATED = 201;
const HTTP_FORBIDDEN = 403;

interface Recorded {
  method: string;
  url: URL;
  body: unknown;
}

/** A real Supabase client whose HTTP layer is replaced, so the request shape is what we test. */
function clientWith(respond: () => { status: number; body: unknown }) {
  const requests: Recorded[] = [];
  const fakeFetch: typeof fetch = async (input, init) => {
    const body = typeof init?.body === 'string' ? (JSON.parse(init.body) as unknown) : null;
    requests.push({ method: init?.method ?? 'GET', url: new URL(String(input)), body });
    const reply = respond();
    return new Response(reply.body === null ? null : JSON.stringify(reply.body), {
      status: reply.status,
      headers: { 'Content-Type': 'application/json' },
    });
  };
  const memory = new Map<string, string>();
  const storage = {
    getItem: async (key: string) => memory.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      memory.set(key, value);
    },
    removeItem: async (key: string) => {
      memory.delete(key);
    },
  };
  const client = createSupabaseClient(
    { supabaseUrl: 'https://test.supabase.co', supabaseAnonKey: 'anon-key' },
    { storage, fetch: fakeFetch },
  );
  return { gateway: createSupabaseWorkoutGateway(client), requests };
}

const sessionRow = {
  id: testUuid(1),
  plan_id: 'full-body-a',
  started_at: '2026-12-03T06:00:00.000Z',
  finished_at: null,
};
const setRow = {
  id: testUuid(2),
  session_id: testUuid(1),
  exercise_id: 'goblet-squat',
  set_number: 1,
  kind: 'reps' as const,
  value: 10,
  weight_kg: 12.5,
  completed_at: '2026-12-03T06:05:00.000Z',
};

describe('Supabase workout gateway', () => {
  it('upserts sessions and sets by client id, and deletes by id', async () => {
    const { gateway, requests } = clientWith(() => ({ status: HTTP_CREATED, body: null }));
    await gateway.upsertSession(sessionRow);
    await gateway.upsertSet(setRow);
    await gateway.deleteSet(setRow.id);

    const [session, set, removal] = requests;
    expect(session?.method).toBe('POST');
    expect(session?.url.pathname).toBe('/rest/v1/workout_sessions');
    expect(session?.url.searchParams.get('on_conflict')).toBe('id');
    expect(session?.body).toEqual(sessionRow);
    expect(set?.url.pathname).toBe('/rest/v1/workout_sets');
    expect(set?.body).toEqual(setRow);
    expect(removal?.method).toBe('DELETE');
    expect(removal?.url.searchParams.get('id')).toBe(`eq.${setRow.id}`);
  });

  it('turns a row-level security rejection into a permanent validation error', async () => {
    const { gateway } = clientWith(() => ({
      status: HTTP_FORBIDDEN,
      body: {
        code: '42501',
        message: 'new row violates row-level security policy',
        details: null,
        hint: null,
      },
    }));
    await expect(gateway.upsertSet(setRow)).rejects.toMatchObject({ code: 'validation' });
  });

  it('treats a dropped connection as retryable', async () => {
    const { gateway } = clientWith(() => {
      throw new TypeError('Network request failed');
    });
    await expect(gateway.deleteSet(setRow.id)).rejects.toMatchObject({ code: 'network' });
  });

  it('accepts an empty success reply', async () => {
    const { gateway } = clientWith(() => ({ status: HTTP_OK, body: [] }));
    await expect(gateway.deleteSet(setRow.id)).resolves.toBeUndefined();
  });
});
