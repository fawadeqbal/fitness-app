import { isAppError } from '@fitness/core';

import { createSupabaseClient } from '@/lib/supabase';
import { testUuid } from '@/test-utils/test-ids';

import { createSupabaseProRepository } from '../api/supabase-pro-repository';

const HTTP_OK = 200;

interface Reply {
  status: number;
  body: unknown;
}

interface Recorded {
  method: string;
  url: URL;
  body: unknown;
}

function repositoryWith(respond: (url: URL) => Reply | 'offline') {
  const requests: Recorded[] = [];
  const fakeFetch: typeof fetch = async (input, init) => {
    const url = new URL(String(input instanceof Request ? input.url : input));
    const body = typeof init?.body === 'string' ? (JSON.parse(init.body) as unknown) : null;
    requests.push({ method: init?.method ?? 'GET', url, body });
    const reply = respond(url);
    if (reply === 'offline') throw new TypeError('Network request failed');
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
  return { repository: createSupabaseProRepository(client), requests };
}

const refusal = (status: number, code: string): Reply => ({
  status,
  body: { error: { code, message: 'refused' } },
});

const MY_PLAN = {
  is_pro: false,
  paywall_enabled: true,
  coach_replies_per_day: 5,
  history_days: 90,
  trial_days: 7,
  is_trial_eligible: true,
  subscription: null,
  gift_ends_at: null,
};

describe('Supabase Pro repository', () => {
  it('reads the plan the server decided', async () => {
    const { repository, requests } = repositoryWith(() => ({ status: HTTP_OK, body: MY_PLAN }));
    const plan = await repository.myPlan();
    expect(plan).toMatchObject({ isPro: false, isPaywallOn: true, historyDays: 90, trialDays: 7 });
    expect(requests[0]?.url.pathname).toBe('/rest/v1/rpc/my_plan');
  });

  it('reads the prices on sale and the plan settings', async () => {
    const { repository, requests } = repositoryWith((url) =>
      url.pathname.endsWith('/billing_prices')
        ? {
            status: HTTP_OK,
            body: [
              {
                id: testUuid(1),
                plan_id: 'pro_yearly',
                provider: 'stripe',
                provider_price_id: 'price_1',
                amount: 3999,
                currency: 'PKR',
                is_active: true,
              },
            ],
          }
        : {
            status: HTTP_OK,
            body: {
              paywall_enabled: true,
              free_coach_replies_per_day: 5,
              pro_coach_replies_per_day: 50,
              free_history_days: 90,
              trial_days: 7,
              updated_at: '2026-12-07T09:00:00+00:00',
            },
          },
    );
    const offer = await repository.offer();
    expect(offer.prices).toEqual([expect.objectContaining({ planId: 'pro_yearly', amount: 3999 })]);
    expect(offer.settings.proCoachRepliesPerDay).toBe(50);
    const prices = requests.find((r) => r.url.pathname.endsWith('/billing_prices'));
    expect(prices?.url.searchParams.get('is_active')).toBe('eq.true');
  });

  it('asks the billing function for checkout and manage links', async () => {
    const { repository, requests } = repositoryWith(() => ({
      status: HTTP_OK,
      body: { data: { url: 'https://checkout.stripe.com/c/pay/cs_1' } },
    }));
    const request = { planId: 'pro_yearly', provider: 'stripe', locale: 'ur' } as const;
    expect(await repository.checkoutUrl(request)).toBe('https://checkout.stripe.com/c/pay/cs_1');
    expect(requests[0]?.url.pathname).toBe('/functions/v1/billing');
    expect(requests[0]?.body).toEqual({ action: 'checkout', ...request });
    await repository.manageUrl('en');
    expect(requests[1]?.body).toEqual({ action: 'manage', locale: 'en' });
  });

  it('turns refusals into kind messages, and never opens an insecure link', async () => {
    const answers: Array<Reply | 'offline'> = [
      refusal(503, 'unavailable'),
      refusal(409, 'conflict'),
      'offline',
      { status: HTTP_OK, body: { data: { url: 'http://pay.example/x' } } },
    ];
    const { repository } = repositoryWith(() => answers.shift() ?? 'offline');
    const failures = [];
    for (let i = 0; i < 4; i += 1) {
      failures.push(await repository.manageUrl('en').catch((error: unknown) => error));
    }
    expect(failures.map((e) => isAppError(e) && [e.code, e.messageKey])).toEqual([
      ['unknown', 'pro.errors.unavailable'],
      ['validation', 'pro.errors.conflict'],
      ['network', 'errors.network'],
      ['unknown', 'errors.unknown'],
    ]);
  });

  it('stops renewing plans before deletion, or says the store has to', async () => {
    const answers: Reply[] = [
      { status: HTTP_OK, body: { data: { cancelled: 1 } } },
      refusal(409, 'manage_in_store'),
      refusal(503, 'unavailable'),
    ];
    const { repository, requests } = repositoryWith(() => answers.shift() ?? refusal(500, 'x'));
    expect(await repository.cancelForDeletion()).toBe('cancelled');
    expect(requests[0]?.body).toEqual({ action: 'cancel_for_deletion' });
    expect(await repository.cancelForDeletion()).toBe('cancel_in_store');
    await expect(repository.cancelForDeletion()).rejects.toMatchObject({
      messageKey: 'pro.errors.unavailable',
    });
  });

  it('reports a plan it cannot read as the server’s fault', async () => {
    const { repository } = repositoryWith(() => ({ status: HTTP_OK, body: { is_pro: 'yes' } }));
    await expect(repository.myPlan()).rejects.toMatchObject({ kind: 'app_error', code: 'unknown' });
  });
});
