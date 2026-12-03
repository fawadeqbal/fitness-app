# Fitness App: engineering rules (short version)
Full rulebook: docs/ENGINEERING_RULES.md · Product plan: docs/PRODUCT_PLAN.md

## Stack
- TypeScript strict monorepo (pnpm + Turborepo): apps/mobile (Expo + Expo Router), apps/web (Next.js, later), packages/{ui,core,api,body3d,i18n,config}, supabase/{migrations,functions,tests}.
- Styling: Unistyles 3 + @rn-primitives (ADR-001); tokens in packages/ui/src/tokens, documented in docs/DESIGN_TOKENS.md.
- Supabase (Postgres + RLS, Auth, Storage, Edge Functions), TanStack Query, Zustand, React Hook Form + Zod, Reanimated, react-three-fiber, RevenueCat, PostHog, Sentry, Claude API.

## Architecture
- Layers: UI -> hooks/state -> domain (packages/core, pure TS) -> data (repositories) -> Supabase. Dependencies point inward only.
- Components never import Supabase or fetch. Hooks call repositories; repositories map rows to domain types with Zod.
- Feature folders (src/features/<name>/{screens,components,hooks,store,api,__tests__,index.ts}); import other features only via their index.ts.
- Server data lives only in TanStack Query (query key factories); UI state in small per-feature Zustand stores; derived values are computed, never stored.
- Workout logging works offline: local queue, client UUIDs, idempotent sync, optimistic UI.
- Secrets, AI calls, payments, XP/badges/leaderboards run in Edge Functions. Never call Claude from the client.
- AI coach returns typed proposals the user accepts; safety guardrails (calorie floors, injury/medical flags) are enforced in code.
- Schema changes only via SQL migrations; RLS on every table (default deny) with a cross-user test; commit generated DB types.

## Code
- SOLID, DRY (rule of three), KISS/YAGNI, composition over inheritance; pure core functions (pass time in).
- Use repository, adapter (wrap every SDK in lib/), strategy, state machines (workout player, onboarding), domain events, feature flags.
- No any, no ts-ignore, no magic numbers, no useEffect for derived data/fetching, no god stores, no prop drilling past 2 levels.
- Names: PascalCase components/types, useX hooks, is/has booleans, kebab-case files, snake_case DB, units in names (weightKg); store metric, convert at display.
- Files under ~300 lines, components under ~150; route files are thin.

## UI/UX
- Only packages/ui components and tokens: no hex colours, raw sizes or fonts in features. Light + dark themes. All copy via i18n (en + ur, RTL-safe start/end).
- Every screen has loading, empty, error (with retry) and success states. Undo for logs and deletes.
- Nielsen heuristics; one primary action per screen; touch targets >= 48dp (64dp in the workout player, thumb zone); kind, never-shaming tone.
- WCAG 2.2 AA: 4.5:1 contrast, labels/roles on every control, font scaling to 200%, screen-reader paths for core flows, no colour-only meaning.
- Motion from tokens (150/250/400 ms), transform/opacity only, respect Reduce Motion, 60 fps.

## Quality gates
- CI: typecheck, ESLint (boundaries, a11y, hooks), Prettier, Jest + RNTL, RLS tests, DB type drift, bundle size, gitleaks.
- Tests: 90%+ on packages/core, every shared component, every RLS policy and Edge Function; Maestro E2E for core flows; bug fixes ship with a failing-first test.
- Small PRs (< ~400 lines), Conventional Commits, screenshots for UI, ADR for costly-to-reverse decisions.
- Never log health data, photos or tokens; tokens in expo-secure-store; consent before health/camera/location; data export and account deletion.
