import { assertEquals } from '@std/assert';

import { createClaudeCoachModel } from './model.ts';

const message = (text: string, stopReason = 'end_turn') => ({
  id: 'msg_1',
  type: 'message',
  role: 'assistant',
  model: 'claude-opus-5-5',
  content: [{ type: 'text', text }],
  stop_reason: stopReason,
  stop_sequence: null,
  usage: { input_tokens: 10, output_tokens: 10 },
});

function fakeFetch(body: unknown) {
  const requests: Record<string, unknown>[] = [];
  const fetchFn = (async (_url: unknown, init?: RequestInit) => {
    requests.push(JSON.parse(String(init?.body)));
    return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } });
  }) as typeof fetch;
  return { fetchFn, requests };
}

const input = {
  history: [
    { role: 'coach' as const, text: 'Welcome!' },
    { role: 'user' as const, text: 'hi' },
    { role: 'coach' as const, text: 'Hi there' },
  ],
  message: 'Too hard today',
  locale: 'ur' as const,
  context: { workouts_last_7_days: 3 },
};

Deno.test(
  'sends a cached system prompt, history starting with the person, and context',
  async () => {
    const { fetchFn, requests } = fakeFetch(
      message(
        JSON.stringify({
          reply: 'Ek set kam karte hain.',
          proposal: { kind: 'scale_volume', value: -1, reason: 'Thakan' },
        }),
      ),
    );
    const model = createClaudeCoachModel({
      apiKey: 'test',
      model: 'claude-opus-5-5',
      fetch: fetchFn,
    });
    const output = await model.reply(input);
    assertEquals(output, {
      text: 'Ek set kam karte hain.',
      change: { kind: 'scale_volume', value: -1 },
      reason: 'Thakan',
    });
    const request = requests[0] as {
      messages: { role: string; content: string }[];
      fallbacks: string;
    };
    assertEquals(
      request.messages.map((m) => m.role),
      ['user', 'assistant', 'user'],
    );
    assertEquals(request.messages[2]?.content.includes('locale: ur'), true);
    assertEquals(request.fallbacks, 'default');
  },
);

Deno.test('returns null on refusal or off-schema output', async () => {
  for (const body of [
    message('{}', 'refusal'),
    message(JSON.stringify({ reply: '', proposal: null })),
  ]) {
    const model = createClaudeCoachModel({
      apiKey: 'test',
      model: 'm',
      fetch: fakeFetch(body).fetchFn,
    });
    assertEquals(await model.reply(input), null);
  }
});
