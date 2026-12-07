import { assertEquals } from '@std/assert';

import type { CoachMessageRow } from '../../../packages/api/src/coach.ts';
import { handleCoachRequest, type CoachDeps, type CoachStore } from './handler.ts';
import type { CoachModel, CoachModelOutput } from './model.ts';

const USER = '00000000-0000-4000-8000-00000000000a';
const NOW = Date.parse('2026-12-03T07:00:00Z');
let idCounter = 0;

function fakeStore(replies = 0, allowance = 50) {
  const rows: CoachMessageRow[] = [];
  const store: CoachStore = {
    saveUserMessage: async (_userId, request) => {
      if (rows.some((row) => row.id === request.clientMessageId)) return;
      rows.push({
        id: request.clientMessageId,
        role: 'user',
        source: 'user',
        content: request.message,
        topic: null,
        safety_flags: [],
        proposal: null,
        proposal_status: null,
        created_at: new Date(NOW).toISOString(),
      });
    },
    countCoachRepliesSince: async () => replies,
    loadHistory: async () => [...rows],
    countWorkoutsSince: async () => 2,
    coachRepliesPerDay: async () => allowance,
    saveCoachReply: async (_userId, reply) => {
      const saved = { ...reply, created_at: new Date(NOW).toISOString() };
      rows.push(saved);
      return saved;
    },
  };
  return { store, rows };
}

const modelReturning = (output: CoachModelOutput | null | Error) => {
  const calls: unknown[] = [];
  const model: CoachModel = {
    reply: async (input) => {
      calls.push(input);
      if (output instanceof Error) throw output;
      return output;
    },
  };
  return { model, calls };
};

const deps = (overrides: Partial<CoachDeps> = {}): CoachDeps => ({
  authenticate: async (header) => (header === 'Bearer good' ? USER : null),
  store: fakeStore().store,
  model: null,
  maxDailyReplies: null,
  now: () => NOW,
  newId: () => `00000000-0000-4000-8000-${String(++idCounter).padStart(12, '0')}`,
  reportError: () => {},
  ...overrides,
});

const send = (message: string, auth = 'Bearer good') =>
  new Request('http://local/coach', {
    method: 'POST',
    headers: { Authorization: auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ clientMessageId: crypto.randomUUID(), message, locale: 'en' }),
  });

const replyOf = async (response: Response) => (await response.json()).data.reply as CoachMessageRow;

Deno.test('rejects missing auth, bad input and other methods', async () => {
  assertEquals((await handleCoachRequest(send('hi', 'Bearer bad'), deps())).status, 401);
  const bad = new Request('http://local', {
    method: 'POST',
    headers: { Authorization: 'Bearer good' },
    body: '{}',
  });
  assertEquals((await handleCoachRequest(bad, deps())).status, 400);
  assertEquals((await handleCoachRequest(new Request('http://local'), deps())).status, 405);
  assertEquals(
    (await handleCoachRequest(new Request('http://local', { method: 'OPTIONS' }), deps())).status,
    200,
  );
});

Deno.test('enforces the daily quota', async () => {
  const response = await handleCoachRequest(send('hi'), deps({ store: fakeStore(50).store }));
  assertEquals(response.status, 429);
  assertEquals((await response.json()).error.code, 'quota');
});

Deno.test('the daily quota comes from the person’s plan', async () => {
  const free = fakeStore(5, 5).store;
  assertEquals((await handleCoachRequest(send('hi'), deps({ store: free }))).status, 429);
  const pro = fakeStore(5, 50).store;
  assertEquals((await handleCoachRequest(send('hi'), deps({ store: pro }))).status, 200);
});

Deno.test('the ceiling caps any plan', async () => {
  const pro = fakeStore(20, 50).store;
  const capped = deps({ store: pro, maxDailyReplies: 20 });
  assertEquals((await handleCoachRequest(send('hi'), capped)).status, 429);
});

Deno.test('if the plan cannot be read the Pro allowance applies and it is reported', async () => {
  let reported = '';
  const { store } = fakeStore(10);
  const broken = {
    ...store,
    coachRepliesPerDay: () => Promise.reject(new Error('rpc missing')),
  };
  const response = await handleCoachRequest(
    send('hi'),
    deps({ store: broken, reportError: (code) => (reported = code) }),
  );
  assertEquals(response.status, 200);
  assertEquals(reported, 'coach_plan_failed');
});

Deno.test('without an AI key the rule coach answers and proposes a change', async () => {
  const { store, rows } = fakeStore();
  const reply = await replyOf(
    await handleCoachRequest(send('That was way too hard'), deps({ store })),
  );
  assertEquals(reply.source, 'rules');
  assertEquals(reply.topic, 'too_hard');
  assertEquals(reply.proposal?.change, { kind: 'scale_volume', setsDelta: -1 });
  assertEquals(reply.proposal_status, 'pending');
  assertEquals(rows.length, 2);
});

Deno.test('Claude answers with a sanitised proposal and gets history and context', async () => {
  const { model, calls } = modelReturning({
    text: 'Let us rest a bit longer.',
    change: { kind: 'adjust_rest', value: 999 },
    reason: 'You are sore.',
  });
  const reply = await replyOf(await handleCoachRequest(send('My legs are sore'), deps({ model })));
  assertEquals(reply.source, 'ai');
  assertEquals(reply.content, 'Let us rest a bit longer.');
  assertEquals(reply.proposal, {
    change: { kind: 'adjust_rest', restSec: 180 },
    reason: 'You are sore.',
  });
  const input = calls[0] as { history: unknown[]; context: Record<string, unknown> };
  assertEquals(input.history.length, 0);
  assertEquals(input.context.workouts_last_7_days, 2);
});

Deno.test('chest pain never reaches the model and never changes the plan', async () => {
  const { model, calls } = modelReturning({ text: 'push through', change: null, reason: null });
  const reply = await replyOf(
    await handleCoachRequest(send('I get chest pain on squats'), deps({ model })),
  );
  assertEquals(calls.length, 0);
  assertEquals(reply.topic, 'safety');
  assertEquals(reply.safety_flags, ['chest_pain']);
  assertEquals(reply.proposal, null);
});

Deno.test('an injury drops any proposal the model makes', async () => {
  const { model } = modelReturning({
    text: 'See a physio first.',
    change: { kind: 'scale_volume', value: 1 },
    reason: 'x',
  });
  const reply = await replyOf(
    await handleCoachRequest(send('I sprained my ankle, add more sets?'), deps({ model })),
  );
  assertEquals(reply.safety_flags, ['injury']);
  assertEquals(reply.proposal, null);
});

Deno.test('unsafe calorie advice from the model is replaced by the safety reply', async () => {
  const { model } = modelReturning({ text: 'Eat 800 kcal a day.', change: null, reason: null });
  const reply = await replyOf(
    await handleCoachRequest(send('How do I cut fast?'), deps({ model })),
  );
  assertEquals(reply.content, null);
  assertEquals(reply.topic, 'safety');
});

Deno.test('model failures and declines fall back to the rule coach', async () => {
  let reported = '';
  const failing = modelReturning(new Error('timeout')).model;
  const reply = await replyOf(
    await handleCoachRequest(
      send('too easy'),
      deps({ model: failing, reportError: (code) => (reported = code) }),
    ),
  );
  assertEquals(reply.source, 'rules');
  assertEquals(reply.topic, 'too_easy');
  assertEquals(reported, 'coach_model_failed');
  const declined = modelReturning(null).model;
  assertEquals(
    (await replyOf(await handleCoachRequest(send('hello'), deps({ model: declined })))).topic,
    'greeting',
  );
});

Deno.test('store failures return a typed 500 without leaking details', async () => {
  const store = {
    ...fakeStore().store,
    saveUserMessage: () => Promise.reject(new Error('db down')),
  };
  const response = await handleCoachRequest(send('hi'), deps({ store }));
  assertEquals(response.status, 500);
  assertEquals((await response.json()).error.code, 'unknown');
});
