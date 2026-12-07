# ADR-004: AI coach

- **Status:** Proposed (accepted when this PR merges)
- **Date:** 2026-12-03
- **Related:** [Product plan, AI coach](../PRODUCT_PLAN.md#ai-coach) · [Engineering rulebook, AI coach architecture](../ENGINEERING_RULES.md)

## Decision

1. **Claude is called only from the `coach` Edge Function** (`supabase/functions/coach`). The app sends the message, a client UUID and the locale; the function verifies the JWT, loads recent chat and workout counts itself, calls Claude, and stores both messages in `coach_messages`. `ANTHROPIC_API_KEY` exists only as a function secret.
2. **Model:** `claude-opus-5-5` by default (override with the `COACH_MODEL` secret), at `low` effort because chat is short and latency-sensitive, with structured JSON output, a cached system prompt, and Anthropic's server-side refusal fallback (`fallbacks: "default"`).
3. **Typed proposals, never writes:** the model can only return one of three plan changes (`scale_volume`, `shorter_session`, `adjust_rest`) as a number; `sanitizePlanChange` clamps it. The person accepts or rejects it on a card (with undo). Accepted changes are applied to plans on read (`applyPlanChanges`), derived from the chat, so nothing touches plan tables.
4. **Guardrails in code, shared by server and app:** `packages/core/src/coach/coach-rules.ts` has no imports, so the Deno function imports the same file the app uses. It flags chest pain, injury, medical conditions, sub-1200 kcal diets and loss faster than 1 kg a week. Chest pain skips the model entirely; injuries drop any proposal; a reply that recommends unsafe calories is replaced by the fixed safety reply.
5. **Graceful without a key:** with no `ANTHROPIC_API_KEY`, or when Claude times out, declines or answers off-schema, the rule coach answers with canned, translated tips and the same proposals. In prototype mode (no Supabase) the app runs the rule coach on the device.
6. **Only the server writes coach messages:** RLS lets people insert their own `user` messages and update only `proposal_status` on coach messages (column grant), so nobody can forge a coach reply or a plan change.

## Why

- **Opus at low effort over a cheaper model:** the latest model at low effort is fast enough for chat and keeps one model and cache namespace; cost is bounded by the daily cap: the person's plan sets it (Free and Pro replies a day in `plan_settings`, 50 by default, ADR-008) and `COACH_DAILY_LIMIT` can cap every plan. Revisit with real usage data.
- **Rules file without imports:** Supabase deploys can import files outside `supabase/functions`, but Deno needs explicit extensions; a self-contained file avoids a build step and keeps one source of truth.
- **Canned topics rendered by the app:** fallback replies stay in English and Urdu without server-side i18n.

## Consequences

- Replies are not streamed yet (the first token target in the rulebook applies once streaming lands); the app shows a typing state.
- Per-tier quotas wait for RevenueCat entitlements; the daily cap applies to everyone for now.
- Prompt changes bump `prompts/v1.ts` and should pass `prompts/evals.ts` (runs only with a key, so not in CI).
