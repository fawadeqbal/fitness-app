// AI coach Edge Function. Secrets live only here (rulebook): ANTHROPIC_API_KEY and the
// service-role key never reach the app. Without ANTHROPIC_API_KEY the rule coach answers,
// so the coach works before any AI key is configured.
import { createClient } from '@supabase/supabase-js';

import { handleCoachRequest } from './handler.ts';
import { createClaudeCoachModel } from './model.ts';
import { createSupabaseCoachStore } from './store.ts';

const DEFAULT_MODEL = 'claude-opus-5-5';

const env = (name: string) => Deno.env.get(name) ?? '';
const supabaseUrl = env('SUPABASE_URL');
const admin = createClient(supabaseUrl, env('SUPABASE_SERVICE_ROLE_KEY'), {
  auth: { persistSession: false, autoRefreshToken: false },
});
const apiKey = env('ANTHROPIC_API_KEY');
// Plans set each person's daily replies (Pro and Free limits in the admin). COACH_DAILY_LIMIT is
// an optional cost ceiling on top of that.
const ceiling = Number(env('COACH_DAILY_LIMIT'));

Deno.serve((req) =>
  handleCoachRequest(req, {
    async authenticate(authorization) {
      const token = authorization?.replace(/^Bearer\s+/i, '');
      if (!token) return null;
      const { data, error } = await admin.auth.getUser(token);
      return error ? null : (data.user?.id ?? null);
    },
    store: createSupabaseCoachStore(admin),
    model: apiKey
      ? createClaudeCoachModel({ apiKey, model: env('COACH_MODEL') || DEFAULT_MODEL })
      : null,
    maxDailyReplies: Number.isFinite(ceiling) && ceiling > 0 ? ceiling : null,
    now: Date.now,
    newId: () => crypto.randomUUID(),
    reportError: (code) => console.error(JSON.stringify({ fn: 'coach', code })),
  }),
);
