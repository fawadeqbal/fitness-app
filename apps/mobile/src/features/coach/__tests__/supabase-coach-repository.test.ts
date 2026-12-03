import { isAppError } from '@fitness/core';

import { createSupabaseClient } from '@/lib/supabase';
import { testUuid } from '@/test-utils/test-ids';

import { createSupabaseCoachRepository } from '../api/supabase-coach-repository';

const HTTP_OK = 200;

interface Recorded {
  method: string;
  url: URL;
  body: unknown;
}

function repositoryWith(respond: (url: URL) => { status: number; body: unknown }) {
  const requests: Recorded[] = [];
  const fakeFetch: typeof fetch = async (input, init) => {
    const url = new URL(String(input instanceof Request ? input.url : input));
    const body = typeof init?.body === 'string' ? (JSON.parse(init.body) as unknown) : null;
    requests.push({ method: init?.method ?? 'GET', url, body });
    const reply = respond(url);
    return new Response(JSON.stringify(reply.body), {
      status: reply.status,
      headers: { 'Content-Type': 'application/json' },
    });
  };
  const memory = new Map<string, string>();
  const client = createSupabaseClient(
    { supabaseUrl: 'https://test.supabase.co', supabaseAnonKey: 'anon-key' },
    {
      storage: {
        getItem: async (key) => memory.get(key) ?? null,
        setItem: async (key, value) => void memory.set(key, value),
        removeItem: async (key) => void memory.delete(key),
      },
      fetch: fakeFetch,
    },
  );
  return { repository: createSupabaseCoachRepository(client), requests };
}

const row = (n: number, role: 'user' | 'coach') => ({
  id: testUuid(n),
  role,
  source: role === 'user' ? 'user' : 'rules',
  content: role === 'user' ? 'too hard' : null,
  topic: role === 'user' ? null : 'too_hard',
  safety_flags: [],
  proposal:
    role === 'user' ? null : { change: { kind: 'scale_volume', setsDelta: -1 }, reason: null },
  proposal_status: role === 'user' ? null : 'pending',
  created_at: `2026-12-03T07:0${n}:00+00:00`,
});

const request = { clientMessageId: testUuid(1), message: 'too hard', locale: 'en' as const };

describe('Supabase coach repository', () => {
  it('lists the newest messages and returns them oldest first', async () => {
    const { repository, requests } = repositoryWith(() => ({
      status: HTTP_OK,
      body: [row(2, 'coach'), row(1, 'user')],
    }));
    const messages = await repository.listMessages();
    expect(messages.map((message) => message.id)).toEqual([testUuid(1), testUuid(2)]);
    expect(requests[0]?.url.pathname).toBe('/rest/v1/coach_messages');
    expect(requests[0]?.url.searchParams.get('order')).toBe('created_at.desc');
  });

  it('sends through the coach Edge Function and parses the reply', async () => {
    const { repository, requests } = repositoryWith(() => ({
      status: HTTP_OK,
      body: { data: { reply: row(2, 'coach') } },
    }));
    const reply = await repository.send(request);
    expect(reply.proposal?.change).toEqual({ kind: 'scale_volume', setsDelta: -1 });
    expect(requests[0]?.url.pathname).toBe('/functions/v1/coach');
    expect(requests[0]?.body).toEqual(request);
  });

  it.each([
    [429, 'quota'],
    [401, 'auth'],
    [500, 'unknown'],
  ] as const)('maps a %i function error to %s', async (status, code) => {
    const { repository } = repositoryWith(() => ({
      status,
      body: { error: { code, message: 'x' } },
    }));
    const error: unknown = await repository.send(request).catch((caught: unknown) => caught);
    expect(isAppError(error) && error.code).toBe(code);
  });

  it('records a decision on a proposal', async () => {
    const { repository, requests } = repositoryWith(() => ({ status: HTTP_OK, body: [] }));
    await repository.decide(testUuid(2), 'accepted');
    expect(requests[0]?.method).toBe('PATCH');
    expect(requests[0]?.body).toEqual({ proposal_status: 'accepted' });
    expect(requests[0]?.url.searchParams.get('id')).toBe(`eq.${testUuid(2)}`);
  });

  it('turns a failed read into an AppError', async () => {
    const { repository } = repositoryWith(() => ({
      status: 403,
      body: { code: '42501', message: 'denied' },
    }));
    const error: unknown = await repository.listMessages().catch((caught: unknown) => caught);
    expect(isAppError(error) && error.code).toBe('validation');
  });
});
