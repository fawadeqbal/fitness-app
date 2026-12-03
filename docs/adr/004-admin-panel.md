# ADR-004: Admin panel

- **Status:** Proposed (accepted when this PR merges)
- **Date:** 2026-12-03
- **Related:** [Engineering rulebook](../ENGINEERING_RULES.md) · [ADR-001](001-styling-and-design-system.md) · [ADR-003](003-auth-and-server-sync.md)

## Decision

1. **A separate Next.js app, `apps/admin`, with static export.** It is a client-side app over Supabase (no server code), so it can be hosted on any static host and has nothing secret in it. `apps/web` stays reserved for the consumer web app.
2. **Postgres is the security boundary.** Admin rights come only from `public.staff_members`, which no client can write; the first admin is inserted once in the SQL editor. Content tables (`exercises`, `challenges`) let admins write through RLS. Users and stats are reached only through `security definer` `admin_*` functions that refuse non-admins (SQLSTATE 42501), and every user action is written to `admin_audit_log`. Admins get no blanket read policy on user tables, so the mobile app never shows an admin other people's data. The panel's gate is a convenience, not a control.
3. **Shared tokens, web components.** React Native components from `packages/ui` do not fit a dense desktop table UI, so the panel has its own small kit in `apps/admin/src/ui`. It reads the same tokens (`packages/ui/src/tokens`) turned into CSS custom properties (`ui/theme-css.ts`) with CSS Modules: one palette, type scale and motion system, light and dark from the system, calmer motion with Reduce Motion. Icons are `lucide-react`, the web build of the app's icon set. Features may not use inline styles (ESLint).
4. **Same architecture as the app:** feature folders, repositories behind interfaces injected through context, TanStack Query for server data, small Zustand stores for UI state (locale, toasts, session), React Hook Form + Zod, all copy in English and Urdu (`packages/i18n/src/admin`, a separate resource so the mobile bundle never ships it), RTL with logical properties.
5. **Deletes:** content deletes are optimistic with Undo (re-create the same row). Account deletion cannot be undone, so it needs the email typed to confirm. Admins cannot suspend, demote or delete themselves.

## Why

- Putting checks in SQL means a leaked anon key or a modified client gains nothing; the cross-user SQL tests cover every function and policy.
- `admin_delete_user` deletes from `auth.users` inside Postgres, so no service-role key or Edge Function is needed, and every user table already cascades.
- Static export keeps hosting free and simple and avoids server sessions.

## Consequences

- Suspension blocks writes to workouts and the profile through restrictive policies; new user tables should add the same `not public.is_suspended()` policy.
- Stats are computed live by SQL. That is fine for thousands of users; materialised daily rollups come when it is not.
- Granting Pro, moderation queues and coach settings from the prototype need their own tables first and come in later PRs.
