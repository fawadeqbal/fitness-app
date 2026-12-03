# ADR-003: Sign-in, session storage and server sync

- **Status:** Proposed (accepted when this PR merges)
- **Date:** 2026-12-03
- **Related:** [Engineering rulebook](../ENGINEERING_RULES.md) (RLS default deny, tokens in secure store, secrets in Edge Functions) · [ADR-002](002-offline-workout-log.md)

## Decision

1. **Sign-in: Supabase Auth email one-time code** (6 digits), behind an `AuthRepository` interface in `features/auth/api`. No passwords to forget, no deep-link setup, and it works the same on Android, iOS and web. Apple and Google sign-in come later as extra strategies on the same interface.
2. **Session storage: `expo-secure-store`** (Keychain / Keystore) through a chunked adapter in `lib/secure-session-storage.ts`, because a Supabase session is larger than SecureStore's ~2 KB value limit. Tokens never touch MMKV or AsyncStorage.
3. **Per-user data scope:** each account gets its own device store (`workout-log-<userId>`) and sync queue, created by `UserScope` when someone signs in. Sign-in and sign-out clear the TanStack Query cache. Signing out keeps unsynced sets on the device under that user, so nothing logged offline is lost.
4. **Server: Supabase Postgres with RLS on every table**, default deny. `user_id` is filled by the database (`default auth.uid()`), never trusted from the client, and sets can only point at the caller's own sessions. Rows are upserted by the client UUID, so retries are harmless. Cross-user behaviour is tested in plain SQL (`supabase/tests`), run in CI against Postgres 16.
5. **Prototype mode stays:** without `EXPO_PUBLIC_SUPABASE_URL` / `_ANON_KEY` the app uses a local user and a mock gateway, so UI work needs no backend.

## Why

- **Email code over magic link:** links need universal links / app schemes per platform and break when opened on another device; a code works anywhere and is easier for beginners.
- **Plain SQL tests over pgTAP:** they run on any Postgres with no extensions, in CI and locally; the helper functions give `ok -` output and fail fast.
- **Errors classified at the edge:** `lib/supabase-errors.ts` maps network, auth, quota and permanent database errors (check, not-null, RLS) to `AppError`, so the queue retries only what can succeed later.

## Consequences

- Generated DB types (`packages/api/src/database.types.ts`) are committed. They are hand-checked for now; a CI drift job needs a Supabase project and comes with the first deployed environment.
- Account deletion relies on `on delete cascade` from `auth.users`; the Edge Function that calls the admin API is a follow-up.
- An `auth` error from sync is retried with backoff; the Supabase client refreshes the token meanwhile.
