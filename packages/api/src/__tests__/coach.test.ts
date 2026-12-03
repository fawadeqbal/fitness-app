import {
  coachSendRequestSchema,
  coachSendResponseSchema,
  parseCoachMessageRow,
  planChangeSchema,
} from '../coach';

const row = {
  id: '3f1c2b9e-6a7d-4f3e-9c1a-2b4d6e8f0a1b',
  role: 'coach',
  source: 'ai',
  content: 'Let us take it a bit easier this week.',
  topic: null,
  safety_flags: [],
  proposal: {
    change: { kind: 'scale_volume', setsDelta: -1 },
    reason: 'You said it felt too hard.',
  },
  proposal_status: null,
  created_at: '2026-12-03T07:00:00.123456+00:00',
};

describe('coach contract', () => {
  it('maps a Postgres row to a coach message, defaulting the proposal to pending', () => {
    const message = parseCoachMessageRow(row);
    expect(message.text).toBe(row.content);
    expect(message.proposal?.status).toBe('pending');
    expect(message.createdAt).toBe(Date.parse('2026-12-03T07:00:00.123Z'));
  });

  it('keeps a decided proposal and a canned topic', () => {
    const message = parseCoachMessageRow({
      ...row,
      content: null,
      topic: 'too_hard',
      proposal_status: 'accepted',
    });
    expect(message.topic).toBe('too_hard');
    expect(message.proposal?.status).toBe('accepted');
    expect(parseCoachMessageRow({ ...row, proposal: null }).proposal).toBeNull();
  });

  it('rejects out-of-range plan changes and unknown safety flags', () => {
    expect(planChangeSchema.safeParse({ kind: 'adjust_rest', restSec: 5 }).success).toBe(false);
    expect(planChangeSchema.safeParse({ kind: 'scale_volume', setsDelta: 3 }).success).toBe(false);
    expect(() => parseCoachMessageRow({ ...row, safety_flags: ['bad'] })).toThrow();
  });

  it('trims messages and refuses empty ones', () => {
    const base = { clientMessageId: row.id, locale: 'ur' };
    expect(coachSendRequestSchema.parse({ ...base, message: '  hi ' }).message).toBe('hi');
    expect(coachSendRequestSchema.safeParse({ ...base, message: '   ' }).success).toBe(false);
  });

  it('accepts both response shapes', () => {
    expect(coachSendResponseSchema.safeParse({ data: { reply: row } }).success).toBe(true);
    expect(
      coachSendResponseSchema.safeParse({ error: { code: 'quota', message: 'limit' } }).success,
    ).toBe(true);
  });
});
