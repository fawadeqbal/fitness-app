import Anthropic from '@anthropic-ai/sdk';
import type { RawPlanChange } from '@fitness/core';
import { z } from 'zod';

import { SYSTEM_PROMPT } from './prompts/v1.ts';

/** One turn of chat history the model sees. Canned replies are summarised as their topic. */
export interface ChatTurn {
  readonly role: 'user' | 'coach';
  readonly text: string;
}

export interface CoachModelInput {
  readonly history: readonly ChatTurn[];
  readonly message: string;
  readonly locale: 'en' | 'ur';
  /** Plain facts from the person's own data, rendered into <context>. */
  readonly context: Readonly<Record<string, string | number>>;
}

export interface CoachModelOutput {
  readonly text: string;
  readonly change: RawPlanChange | null;
  readonly reason: string | null;
}

/** Strategy for answering: Claude when a key is configured, otherwise the rule coach. */
export interface CoachModel {
  reply(input: CoachModelInput): Promise<CoachModelOutput | null>;
}

const outputSchema = z.object({
  reply: z.string().min(1),
  proposal: z
    .object({
      kind: z.enum(['scale_volume', 'shorter_session', 'adjust_rest']),
      value: z.number(),
      reason: z.string(),
    })
    .nullable(),
});

/** JSON schema for structured outputs (kept by hand: small, and must stay strict). */
const OUTPUT_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['reply', 'proposal'],
  properties: {
    reply: { type: 'string' },
    proposal: {
      anyOf: [
        { type: 'null' },
        {
          type: 'object',
          additionalProperties: false,
          required: ['kind', 'value', 'reason'],
          properties: {
            kind: { type: 'string', enum: ['scale_volume', 'shorter_session', 'adjust_rest'] },
            value: { type: 'integer' },
            reason: { type: 'string' },
          },
        },
      ],
    },
  },
} as const;

const MAX_OUTPUT_TOKENS = 4096;
const REQUEST_TIMEOUT_MS = 25_000;

const toMessages = (input: CoachModelInput): Anthropic.Beta.BetaMessageParam[] => {
  const turns = input.history.map((turn): Anthropic.Beta.BetaMessageParam => ({
    role: turn.role === 'user' ? 'user' : 'assistant',
    content: turn.text,
  }));
  // The API needs the conversation to start with the person.
  const firstUser = turns.findIndex((turn) => turn.role === 'user');
  const history = firstUser === -1 ? [] : turns.slice(firstUser);
  const context = Object.entries({ locale: input.locale, ...input.context })
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n');
  return [
    ...history,
    { role: 'user', content: `<context>\n${context}\n</context>\n\n${input.message}` },
  ];
};

export interface ClaudeCoachOptions {
  readonly apiKey: string;
  readonly model: string;
  /** HTTP layer; injected by tests. */
  readonly fetch?: typeof fetch;
}

/** Claude adapter. Returns null when Claude declines or answers off-schema; callers fall back. */
export function createClaudeCoachModel(options: ClaudeCoachOptions): CoachModel {
  const { apiKey, model } = options;
  const client = new Anthropic({
    apiKey,
    timeout: REQUEST_TIMEOUT_MS,
    maxRetries: 1,
    ...(options.fetch ? { fetch: options.fetch } : {}),
  });
  return {
    async reply(input) {
      const response = await client.beta.messages.create({
        model,
        max_tokens: MAX_OUTPUT_TOKENS,
        // A safety classifier decline is retried server-side on Anthropic's recommended model.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        // Chat is short and latency-sensitive: low effort keeps it quick and cheap.
        output_config: {
          effort: 'low',
          format: { type: 'json_schema', schema: OUTPUT_JSON_SCHEMA },
        },
        system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
        messages: toMessages(input),
      });
      if (response.stop_reason === 'refusal' || response.stop_reason === 'max_tokens') return null;
      const text = response.content.find((block) => block.type === 'text');
      if (!text || text.type !== 'text') return null;
      const parsed = outputSchema.safeParse(JSON.parse(text.text));
      if (!parsed.success) return null;
      const { reply, proposal } = parsed.data;
      return {
        text: reply,
        change: proposal ? { kind: proposal.kind, value: proposal.value } : null,
        reason: proposal?.reason ?? null,
      };
    },
  };
}
