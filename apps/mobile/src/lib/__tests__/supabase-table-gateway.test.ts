import { appError } from '@fitness/core';

import { testUuid } from '@/test-utils/test-ids';

import { createSupabaseClient } from '../supabase';
import { createSupabaseTableGateway } from '../supabase-table-gateway';

const HTTP_OK = 200;
const HTTP_CREATED = 201;
const HTTP_BAD_REQUEST = 400;

function gatewayWith(status: number, body: unknown) {
  const requests: { method: string; url: URL }[] = [];
  const fakeFetch: typeof fetch = async (input, init) => {
    requests.push({ method: init?.method ?? 'GET', url: new URL(String(input)) });
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  };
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
  return { gateway: createSupabaseTableGateway(client), requests };
}

describe('Supabase table gateway', () => {
  it('upserts by id and deletes by id', async () => {
    const { gateway, requests } = gatewayWith(HTTP_CREATED, null);
    await gateway.upsert('meal_logs', { id: testUuid(1) });
    await gateway.remove('water_logs', testUuid(2));
    expect(requests[0]?.method).toBe('POST');
    expect(requests[0]?.url.searchParams.get('on_conflict')).toBe('id');
    expect(requests[1]?.method).toBe('DELETE');
    expect(requests[1]?.url.pathname).toContain('water_logs');
  });

  it('lists the newest rows first', async () => {
    const { gateway, requests } = gatewayWith(HTTP_OK, [{ id: testUuid(3) }]);
    expect(await gateway.list('weight_logs')).toEqual([{ id: testUuid(3) }]);
    expect(requests[0]?.url.searchParams.get('order')).toBe('measured_at.desc');
  });

  it('turns a rejected row into a permanent app error', async () => {
    const { gateway } = gatewayWith(HTTP_BAD_REQUEST, {
      code: '23514',
      message: 'check violation',
    });
    await expect(gateway.upsert('weight_logs', { id: testUuid(4) })).rejects.toEqual(
      expect.objectContaining({ kind: appError('validation').kind }),
    );
  });
});
