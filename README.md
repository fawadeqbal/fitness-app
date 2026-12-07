# Fitness app

All-in-one fitness coach: guided workouts, tracking and an AI coach. Mobile first (Expo), web later.

- Product plan: [docs/PRODUCT_PLAN.md](docs/PRODUCT_PLAN.md)
- Engineering rules: [docs/ENGINEERING_RULES.md](docs/ENGINEERING_RULES.md) (short version in [CLAUDE.md](CLAUDE.md))
- Design tokens: [docs/DESIGN_TOKENS.md](docs/DESIGN_TOKENS.md) · ADRs in [docs/adr](docs/adr)

## Layout

| Path              | What                                                                                |
| ----------------- | ----------------------------------------------------------------------------------- |
| `apps/mobile`     | Expo Router app (`src/app` routes are thin; features live in `src/features/<name>`) |
| `packages/core`   | Pure domain logic: workout player machine, offline queue, XP, streaks, units        |
| `packages/ui`     | Design system: tokens, Unistyles themes, components, fitness patterns               |
| `packages/api`    | Zod schemas for every storage and API boundary                                      |
| `packages/i18n`   | English and Urdu copy                                                               |
| `packages/config` | Shared TypeScript and ESLint presets                                                |

## Run

Requires Node 22 and pnpm 10.

```sh
pnpm install
pnpm typecheck && pnpm lint && pnpm test
```

The app needs a development build (Unistyles 3 and MMKV use Nitro Modules, so Expo Go is not enough):

```sh
cd apps/mobile
pnpm expo run:android   # or run:ios; or `eas build --profile development`
pnpm start              # then open the dev client
```

`pnpm --filter @fitness/mobile web` runs the web build for quick UI checks.

Release APKs are built by GitHub Actions on every `v*` tag or manual run and attached to a GitHub Release; see [docs/RELEASING.md](docs/RELEASING.md).

### Backend (optional)

Without settings the app runs in prototype mode: a local user, mock plans, and sync to a stand-in server.
To use a real Supabase project, copy `apps/mobile/.env.example` to `apps/mobile/.env.local` and fill in the
project URL and anon key, then apply the migrations with `supabase db push`.

Database security tests run against any empty Postgres 16:

```sh
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres supabase/tests/run.sh
```

### AI coach

The coach tab works without any AI key: it answers with built-in tips and can still suggest plan changes.
To turn on Claude, deploy the function and set its secret (never put the key in the app):

```sh
supabase functions deploy coach
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...   # optional: COACH_MODEL, COACH_DAILY_LIMIT
```

Function tests: `cd supabase/functions && deno test --allow-env --config coach/deno.json coach/`. See [ADR-004](docs/adr/004-ai-coach.md).

### Pro plans and payments

Pro (monthly or yearly) is decided by the server: Postgres keeps each subscription's state and the rules for what it gives, the app and the coach only read them. Payments go through provider adapters in Edge Functions (`billing` for checkout and managing a plan, `billing-webhook` for provider events), with Stripe first and room for Google Play, Safepay or a merchant of record later. It all ships switched off: the paywall is off and nothing is for sale until the keys, prices and switch are set. See [docs/PAYMENTS.md](docs/PAYMENTS.md) and [ADR-008](docs/adr/008-pro-plans-and-payments.md).

Function tests: `cd supabase/functions && deno test --allow-env --config billing/deno.json _shared/billing/ billing/`.

After a schema change, regenerate `packages/api/src/database.types.ts` with `pnpm --filter @fitness/api db:types`.

## Admin panel (`apps/admin`)

A Next.js web app for staff: overview stats, users (search, admin access, suspend, delete), the exercise library and challenges. It builds to static files (`apps/admin/out`), so any static host works. Screens: [docs/screenshots/admin](docs/screenshots/admin).

```sh
cp apps/admin/.env.example apps/admin/.env.local   # Supabase URL + anon key
pnpm --filter @fitness/admin dev                     # http://localhost:3001
pnpm --filter @fitness/admin build                   # static export in apps/admin/out
```

Admin rights live only in the database. After applying the migrations, make the first admin once in the Supabase SQL editor (the account must already exist, e.g. by signing in to the app):

```sql
insert into public.staff_members (user_id)
select id from auth.users where email = 'you@example.com';
```

From then on, admins grant or remove admin access from the Users screen. Sign-in uses an email code, so enable the Email provider in Supabase Auth. See [ADR-004](docs/adr/004-admin-panel.md).
