import { assertEquals, assertRejects, assertThrows } from '@std/assert';

import {
  createStripeClient,
  encodeForm,
  STRIPE_API_VERSION,
  StripeApiError,
  stripePath,
} from './client.ts';

interface Sent {
  readonly url: string;
  readonly method: string;
  readonly headers: Headers;
  readonly body: string | null;
}

function fakeFetch(status: number, body: unknown) {
  const sent: Sent[] = [];
  const fetcher: typeof fetch = async (input, init) => {
    sent.push({
      url: String(input),
      method: init?.method ?? 'GET',
      headers: new Headers(init?.headers),
      body: typeof init?.body === 'string' ? init.body : null,
    });
    return new Response(JSON.stringify(body), { status });
  };
  return { fetcher, sent };
}

Deno.test('encodes nested params the way Stripe reads them', () => {
  assertEquals(
    encodeForm({
      mode: 'subscription',
      line_items: [{ price: 'price_1', quantity: 1 }],
      subscription_data: { metadata: { user_id: 'u 1' }, trial_period_days: undefined },
      expand: ['schedule'],
      locale: null,
      origin_context: 'mobile_app',
    }),
    'mode=subscription&line_items[0][price]=price_1&line_items[0][quantity]=1' +
      '&subscription_data[metadata][user_id]=u%201&expand[0]=schedule&origin_context=mobile_app',
  );
  assertEquals(
    encodeForm({ success_url: 'https://x.test/done/?result=success' }),
    'success_url=https%3A%2F%2Fx.test%2Fdone%2F%3Fresult%3Dsuccess',
  );
});

Deno.test('posts form data with the key, pinned version and idempotency key', async () => {
  const { fetcher, sent } = fakeFetch(200, { id: 'cus_1' });
  const client = createStripeClient({ secretKey: 'sk_test_1', fetch: fetcher });
  assertEquals(await client.post('/v1/customers', { metadata: { user_id: 'u1' } }, 'customer-u1'), {
    id: 'cus_1',
  });
  const [request] = sent;
  assertEquals(request?.url, 'https://api.stripe.com/v1/customers');
  assertEquals(request?.method, 'POST');
  assertEquals(request?.headers.get('Authorization'), 'Bearer sk_test_1');
  assertEquals(request?.headers.get('Stripe-Version'), STRIPE_API_VERSION);
  assertEquals(request?.headers.get('Idempotency-Key'), 'customer-u1');
  assertEquals(request?.headers.get('Content-Type'), 'application/x-www-form-urlencoded');
  assertEquals(request?.body, 'metadata[user_id]=u1');
});

Deno.test('gets with a query string and deletes without a body', async () => {
  const { fetcher, sent } = fakeFetch(200, {});
  const client = createStripeClient({ secretKey: 'sk_test_1', fetch: fetcher });
  await client.get('/v1/subscriptions/sub_1', { expand: ['schedule'] });
  await client.del('/v1/subscriptions/sub_1');
  assertEquals(sent[0]?.url, 'https://api.stripe.com/v1/subscriptions/sub_1?expand[0]=schedule');
  assertEquals(sent[1]?.method, 'DELETE');
  assertEquals(sent[1]?.body, null);
});

Deno.test('turns Stripe errors into typed errors without their message', async () => {
  const { fetcher } = fakeFetch(404, {
    error: {
      type: 'invalid_request_error',
      code: 'resource_missing',
      message: 'No such subscription: sub_x',
    },
  });
  const client = createStripeClient({ secretKey: 'sk_test_1', fetch: fetcher });
  const error = await assertRejects(() => client.get('/v1/subscriptions/sub_x'), StripeApiError);
  assertEquals(
    [error.status, error.type, error.code],
    [404, 'invalid_request_error', 'resource_missing'],
  );
  assertEquals(error.message.includes('sub_x'), false);
});

Deno.test('only Stripe-shaped ids go into paths', () => {
  assertEquals(stripePath('/v1/subscriptions', 'sub_sched_1Ab'), '/v1/subscriptions/sub_sched_1Ab');
  assertThrows(() => stripePath('/v1/subscriptions', '../customers'));
  assertThrows(() => stripePath('/v1/subscriptions', 'sub_1?expand=x'));
});
