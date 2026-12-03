# Fitness App Engineering Rulebook

Dec 2, 2026 · Fawad Iqbal · Source: [Claude Doc](https://claude.ai/artifact/AMMRyVNa2o7YDSrxpzMCj3)

## How to use this rulebook

These rules apply to all code, design and content in the fitness app, from the clickable prototype onward. Every rule is written to be checked in review or by a tool.

- **MUST** = blocking in code review or CI. **SHOULD** = default; break it only with a one-line reason in the PR. **AVOID** = needs a reason in the PR.
- When a tool can enforce a rule (ESLint, TypeScript, CI), the tool wins over memory. Add the lint rule rather than repeating the comment.
- To change a rule, open a PR that edits this doc's source copy (`docs/ENGINEERING_RULES.md`) and the matching lint/CI config in the same change. Record the reason in `docs/adr/` when it changes architecture.
- The product principles in the [product plan](PRODUCT_PLAN.md) (show don't tell, human tone, zero-friction logging, safe by default) outrank any rule here when they conflict.

## Tech stack baseline

The stack is fixed by the product plan: a TypeScript monorepo with an Expo mobile app first, Supabase as the backend, and a Next.js web app later that reuses shared packages. Adding a new library that overlaps one below needs an ADR.

| Concern | Standard choice | Rule |
| --- | --- | --- |
| Language | TypeScript, `strict: true` | MUST: no `any`, no `@ts-ignore` without a linked issue |
| Monorepo | pnpm workspaces + Turborepo | MUST: shared code lives in `packages/`, never copied between apps |
| Mobile | React Native + Expo (dev client, EAS Build/Update) | MUST: Expo Router for navigation |
| Web (later) | Next.js App Router | SHOULD reuse `packages/ui`, `core`, `api` |
| Server state | TanStack Query | MUST: all remote data goes through query hooks |
| Client state | Zustand (small stores) | AVOID Redux, React Context for frequently changing values |
| Forms and validation | React Hook Form + Zod | MUST: one Zod schema per form and API boundary |
| Styling | Unistyles 3 + `@rn-primitives` headless primitives, tokens in `packages/ui/src/tokens` ([ADR-001](adr/001-styling-and-design-system.md), [design tokens](DESIGN_TOKENS.md)) | MUST: no raw colours, sizes or fonts in feature code; only `packages/ui` imports Unistyles or `@rn-primitives` |
| 3D | react-three-fiber + glTF models | MUST: lives only in `packages/body3d` |
| Motion | Reanimated, Lottie/Rive | MUST: durations and easings from tokens |
| Backend | Supabase: Postgres + RLS, Auth, Storage, Edge Functions (Deno) | MUST: migrations in git, no dashboard-only changes |
| AI | Claude API (Sonnet for coaching, Haiku for quick tasks) via Edge Functions | MUST: never called from the client |
| Payments | RevenueCat | MUST: entitlement checks via one `useEntitlement()` hook |
| Analytics / errors | PostHog + Sentry | MUST: events from a typed catalogue |
| Testing | Jest + React Native Testing Library, Maestro (E2E), pgTAP or SQL tests for RLS | see Maintainability |

Prototype phase (1 to 2 weeks): the same Expo app with mock data behind the same repository interfaces, so prototype screens become real screens instead of throwaway code.

## Software architecture

The app is a feature-sliced, layered client over a thin, secure backend: screens call hooks, hooks call repositories, repositories are the only code that talks to Supabase or devices. Dependencies point one way, inward toward pure domain logic.

_(Diagram: app layers and backend; arrows show allowed dependencies. See the source doc.)_

Each layer calls only the layer below it or the pure domain package. Only Edge Functions hold keys for paid or secret services.

### Layers (MUST)

1. **UI layer** (`app/` routes, `features/*/screens`, `features/*/components`): renders and handles input. No fetching, no business rules, no Supabase imports.
2. **State and hooks layer** (`features/*/hooks`, `features/*/store`): TanStack Query hooks for server data, Zustand for UI/session state. Orchestrates; holds no rules.
3. **Domain layer** (`packages/core`): pure TypeScript. Training load, XP, streak rules, calorie targets, plan adaptation, unit conversion. No React, no I/O, 100% unit-testable.
4. **Data layer** (`features/*/api` repositories, `packages/api`): Supabase queries, HealthKit/Health Connect, RevenueCat, local storage. Maps raw rows to domain types with Zod.
5. **Backend** (Supabase): Postgres with RLS for user data, Edge Functions for anything secret, paid or cross-user (AI coach, food lookup, webhooks, scheduled reminders).

Don't: `supabase.from('workout_sets')` inside a component. Do: `useWorkoutSets(sessionId)` → `workoutRepo.listSets(sessionId)`.

### Feature modules (MUST)

- One folder per product area: `today`, `train`, `workout-player`, `body-map`, `nutrition`, `progress`, `coach`, `gamification`, `onboarding`, `social`, `settings`.
- A feature exposes a public API through its `index.ts`. Other features import only from that file, never from its internals.
- Features MUST NOT import each other's stores. Cross-feature effects (a finished workout grants XP) go through a domain event or a backend trigger, not direct calls.

### Data flow and state (MUST)

- **Server state** (anything stored in Postgres) lives only in TanStack Query. Never copy it into Zustand or `useState`.
- **Client state** (open sheet, active workout timer, onboarding draft) lives in a small Zustand store per feature, or local `useState` if only one component uses it.
- **Derived values** are computed with selectors or `packages/core` functions, never stored. Don't store `totalVolume`; compute it from sets.
- Query keys come from a key factory per feature (`workoutKeys.session(id)`). No inline string arrays.
- Mutations use optimistic updates for logging actions (set done, glass of water) so taps feel instant, with rollback on error.

### Offline-first workout logging (MUST)

Gyms have poor signal. The workout player and set logging MUST work fully offline: writes go to a local queue (MMKV or SQLite), sync when online, and are idempotent via client-generated UUIDs. Conflicts resolve last-write-wins per set row. Show a quiet sync indicator, never a blocking error.

### API and backend (MUST)

- Simple CRUD on the user's own rows: direct Supabase client calls, protected by RLS.
- Anything that uses a secret key, costs money, touches other users or must be trusted (AI coach, meal photo analysis, XP grants, leaderboards, subscription webhooks): an Edge Function.
- Every Edge Function validates input with Zod, checks the JWT, returns a typed `{ data } | { error: { code, message } }` shape, and logs to Sentry.
- Schema changes only through SQL migrations in `supabase/migrations`, reviewed in PRs. Generated DB types (`supabase gen types`) are committed and CI fails if they drift.
- Business rules that grant value (XP, badges, streak freezes, PR detection for leaderboards) run on the server. The client may predict them for instant feedback, but the server is the source of truth.

### AI coach architecture (MUST)

- The client sends intent plus IDs; the Edge Function loads the user's context, calls Claude, and returns structured output validated by Zod.
- Plan changes from the coach come back as typed proposals (`PlanChangeProposal`) that the user accepts or rejects. The model never writes to plan tables directly.
- Safety guardrails (calorie floors, injury and chest-pain flags, no diagnosis) are enforced in code after the model replies, not only in the prompt.
- Per-user rate limits and token budgets by tier; cache common answers.
- Prompts live in versioned files (`supabase/functions/coach/prompts/`), each with a small eval set run in CI.

## Code and folder structure

One monorepo, organised by feature first and layer second, so everything for "nutrition" sits together and can be found, changed or deleted as one unit.

```
fitness-app/
  apps/
    mobile/                 # Expo app
      app/                  # Expo Router routes only: thin files that render a feature screen
        (tabs)/today.tsx    # -> <TodayScreen/> from features/today
      src/
        features/
          workout-player/
            screens/        # full screens
            components/     # feature-only components
            hooks/          # useActiveWorkout, useLogSet (TanStack Query)
            store/          # Zustand store, if needed
            api/            # workoutRepo: Supabase + offline queue
            utils/
            __tests__/
            index.ts        # public API of the feature
          nutrition/ ...
        providers/          # QueryClient, theme, auth, i18n
        lib/                # app-wide adapters: supabase client, sentry, analytics
    web/                    # Next.js (later)
  packages/
    ui/                     # design system: tokens, primitives, components
    core/                   # pure domain logic and types (no React)
    api/                    # shared Zod schemas, generated DB types, API clients
    body3d/                 # 3D body map + exercise animation components
    i18n/                   # en + ur strings
    config/                 # eslint, tsconfig, prettier presets
  supabase/
    migrations/             # SQL, one per change
    functions/              # Edge Functions (coach, meal-photo, webhooks)
    tests/                  # RLS and SQL tests
  docs/
    ENGINEERING_RULES.md
    adr/                    # architecture decision records
```

### Import rules (MUST, enforced by ESLint `import/no-restricted-paths` or `eslint-plugin-boundaries`)

| From | May import | Must not import |
| --- | --- | --- |
| `app/` routes | `features/*` public `index.ts`, `packages/ui` | feature internals, Supabase |
| `features/X` | own folder, `packages/*`, `lib/` | `features/Y` internals, other feature stores |
| `packages/ui` | `packages/core` types | any feature, Supabase, app code |
| `packages/core` | nothing but other pure TS | React, React Native, Supabase, network |
| `packages/api` | `packages/core` | UI, features |

- Use path aliases (`@/features/...`, `@fitness/ui`). No `../../../` deeper than two levels.
- Co-locate tests, stories and styles next to the file they cover.
- Files: max ~300 lines; components: max ~150 lines. Over that, split.
- One exported component per file. Route files stay under 20 lines.
- No `utils/` dumping ground at the root: a helper belongs to the feature that uses it until a second feature needs it, then it moves to a package.

## Design principles and patterns

Prefer simple, composable functions and components over clever abstractions. Each principle below maps to a concrete check a reviewer can make.

| Principle | Rule in this codebase | Don't | Do |
| --- | --- | --- | --- |
| Single responsibility (S) | A component renders; a hook fetches or orchestrates; a `core` function decides. | `WorkoutCard` that fetches, computes XP and renders | `WorkoutCard` gets props; `useWorkout` fetches; `calcXp()` computes |
| Open/closed (O) | Extend by adding variants, config or strategies, not by editing `if` chains. | `if (goal === 'fat') ... else if (goal === 'muscle')` spread across files | A `goalStrategies` map: `{ loseFat, buildMuscle }` each implementing `PlanStrategy` |
| Liskov (L) | Every implementation of an interface is a drop-in swap. | `MockHealthRepo` that throws on `getSleep` | Mock and real `HealthRepo` return the same types and empty results |
| Interface segregation (I) | Small, focused props and interfaces. | `<ExerciseRow exercise user plan settings />` | `<ExerciseRow name muscle sets onPress />` |
| Dependency inversion (D) | Features depend on repository interfaces, injected via providers. | `import { supabase }` in a hook | `const repo = useRepo('workouts')`; tests inject a fake |
| DRY | Remove duplication of knowledge, not of shape. Rule of three before abstracting. | One generic `<Card>` with 14 boolean props | Duplicate twice, extract on the third use with a clear name |
| KISS / YAGNI | Build for the current roadmap phase only. | A plugin system for future wearables | One `HealthRepo` with two implementations (HealthKit, Health Connect) |
| Composition over inheritance | Compose components and hooks; no class hierarchies. | `class PremiumButton extends Button` | `<Button variant="premium">` or `<Paywall><Button/></Paywall>` |
| Pure core, effects at edges | Domain functions are pure and deterministic; time and randomness are passed in. | `calcStreak()` calling `new Date()` | `calcStreak(logs, today)` |
| Fail loud in dev, graceful in prod | Assert invariants; never swallow errors silently. | `catch {}` | `catch (e) { reportError(e); return fallback }` |

### Patterns to use

- **Repository**: one per aggregate (`workoutRepo`, `mealRepo`, `healthRepo`) hiding Supabase, HealthKit and offline storage.
- **Adapter**: wrap every third-party SDK (RevenueCat, PostHog, Sentry, HealthKit) in `lib/` so it can be swapped or mocked in one place.
- **Strategy**: goal-based plan generation, coach personalities, unit systems (kg/lb).
- **State machine** (XState or a typed reducer): the workout player (idle → warm-up → set → rest → next → finished), onboarding steps, paywall. No tangle of booleans like `isResting && !isPaused`.
- **Domain events**: `workout.completed` triggers XP, streak, muscle heat map and coach updates without the player knowing about them.
- **Container/presenter**: screens wire hooks to presentational components; presentational components are testable and storybook-ready.
- **Feature flags**: every new feature ships behind a PostHog flag so it can be turned off without a release.

### Patterns to avoid

- God components and god stores (one `useAppStore` for everything).
- Prop drilling more than 2 levels: lift into a feature store or context.
- `useEffect` for derived state or data fetching. Compute in render or use TanStack Query.
- Singletons with hidden global state, except the clients created in `lib/`.
- Magic numbers and strings: name them (`MIN_DAILY_KCAL_FEMALE = 1200`) in `packages/core/constants`.

## Reusability: the design system

Every pixel on screen comes from `packages/ui`, which is built in three layers: tokens, primitives, components. Feature code composes these and never restyles them from scratch.

### Tokens (MUST)

- Defined once in `packages/ui/src/tokens` (values and usage in [DESIGN_TOKENS.md](DESIGN_TOKENS.md)), registered as Unistyles themes, and exported for mobile, web and Figma (Tokens Studio or Figma variables), so design and code use the same names.
- Categories: `color` (semantic: `bg.surface`, `text.primary`, `accent.move`, `accent.eat`, `accent.drink`, `status.success`), `space` (4-pt scale named `xs` 4 to `4xl` 64), `radius`, `size` (touch targets, icons), `font` (named styles: `display`, `headline`, `title`, `body`, `label`, `caption`, `numericM/L/XL`), `motion` (`duration.fast 150ms`, `base 250ms`, `slow 400ms`, named easings and springs), `elevation`, `zIndex`.
- Light and dark themes from day one; components read semantic tokens only, so a theme is a token swap. Every semantic colour pair is contrast-tested in CI (`packages/ui/src/tokens/__tests__/contrast.test.ts`).
- Don't: `color: '#22C55E'`, `padding: 13`. Do: `color: theme.color.accent.move`, `padding: theme.space.lg`. Lint rule bans hex literals and raw numbers in style props outside `packages/ui`.

### Component layers

| Layer | Examples | Rules |
| --- | --- | --- |
| Primitives | `Box`, `Stack`, `Text`, `Icon`, `Pressable` | Only place that touches raw styling. Complex widgets wrap `@rn-primitives` for roles and focus. |
| Components | `Button`, `Card`, `Chip`, `Sheet`, `ProgressRing`, `Stepper`, `Slider`, `EmptyState`, `Toast`, `Skeleton` | Variants via a typed `variant`/`size` prop; accessible by default; story + test each. |
| Fitness patterns | `ExerciseCard`, `SetRow`, `RestTimer`, `MacroBar`, `WaterGlass`, `StreakBadge`, `XpBurst`, `CoachBubble`, `PlanChangeCard` | Domain-shaped but data-agnostic: take plain props, never fetch. |
| Feature components | `TodayWorkoutCard`, `MealTimeline` | Live in the feature; promote to `packages/ui` when a second feature needs them. |

### Component API rules

- Props are typed, minimal and named for intent (`onComplete`, not `handleClick2`).
- Prefer `variant="primary" | "secondary" | "ghost"` over boolean flags. More than 3 booleans means split the component.
- Support `children` and slots (`leading`, `trailing`) instead of adding props for every layout case.
- Every shared component has a Storybook story showing all variants, loading, empty, error and disabled states, light and dark.
- Reusable logic lives in hooks (`useCountdown`, `useHaptics`, `useUnits`, `useDebouncedSave`), not copied between components.
- Content (strings) is never hard-coded: all copy goes through `packages/i18n` keys (English + Urdu, RTL-ready).

## UI/UX heuristics

The app must be usable mid-set, sweaty, one-handed and out of breath, by a beginner who is unsure of themselves. Every screen is reviewed against Nielsen's 10 heuristics, the fitness rules and the accessibility bar below before it is called done.

### Nielsen's 10, applied to this app

| Heuristic | Rule for this app |
| --- | --- |
| 1. Visibility of system status | Show sync state, rest time left, set X of Y and plan progress at all times. Any action over 300 ms shows a skeleton or spinner; over 1 s shows progress text. |
| 2. Match the real world | Gym words beginners know ("sets", "reps", "rest"); explain jargon (RPE, 1RM, HRV) with a tap-to-learn tooltip. Units follow the user's locale (kg/lb, km/mi). |
| 3. User control and freedom | Every log, plan change and delete has Undo (toast for 5 s). Pause or exit a workout at any point without losing data. |
| 4. Consistency and standards | Same component for the same job everywhere; follow iOS and Android platform conventions for back, sheets and haptics. |
| 5. Error prevention | Sensible defaults (auto-fill last weight), sliders and steppers over free typing, confirm only destructive actions. Block unsafe inputs (calorie target under the floor). |
| 6. Recognition over recall | Show last session's numbers beside today's inputs; show exercise demos inline, not on a separate screen. |
| 7. Flexibility and efficiency | One-tap "Start today's workout"; long-press and swipe shortcuts for regular lifters; quick-add for frequent meals. |
| 8. Aesthetic and minimalist design | One primary action per screen. The workout player shows only: move, set, reps/weight, timer, next. |
| 9. Help users recover from errors | Plain-language errors that say what happened and what to do ("No signal. Your sets are saved and will sync later."). Never a raw error code. |
| 10. Help and documentation | Contextual help where needed (form tips on the demo, "why this plan" on the plan card). The coach is the help system. |

### Fitness-specific UX rules

- **Gym-proof touch targets**: at least 48×48 dp everywhere; primary actions in the workout player at least 64 dp and in the bottom third of the screen (thumb zone).
- **Glanceable**: key numbers (timer, reps, weight) readable at arm's length: `numeric` style at 32 pt or more in the player.
- **Keep the screen awake** during a workout and support lock-screen / Live Activity controls.
- **Haptics and sound** confirm set completion and rest end, so the user does not have to look.
- **Human, kind tone**: never shame. "Missed Monday? No problem, here's a 10-minute option." Copy is reviewed against the coach voice guide.
- **Empty states teach and lead to action**: never a blank chart; show what will appear and one button to get there.
- **Onboarding** ends in a first workout in under 2 minutes; every step after 4 is skippable.
- **Safety in the UI**: injury flags, calorie floors and "see a professional" messages are visible and never hidden behind the paywall.
- **Paywalls** never interrupt a workout in progress and always have a clear close button.

### Accessibility (MUST, target WCAG 2.2 AA)

- Text contrast at least 4.5:1 (3:1 for large text and UI icons), checked in both themes. Never use colour alone (the muscle heat map also uses pattern or labels).
- Every interactive element has `accessibilityLabel`, `accessibilityRole` and state; icons-only buttons always labelled.
- Supports Dynamic Type / font scaling up to 200% without clipping; test with the largest setting.
- Full VoiceOver and TalkBack paths for core flows: onboarding, start workout, log set, log meal.
- The 3D body map has an accessible alternative: a searchable muscle list with the same actions.
- Urdu is right-to-left: layouts use `start`/`end`, never `left`/`right`.
- Timers announce remaining time to screen readers at sensible intervals, not every second.

### Motion

- Motion explains (a ring filling, a set sliding to done) or celebrates (PR confetti). Never decorative motion that delays a task.
- Durations and easings from `motion` tokens only: 150 ms for feedback, 250 ms for transitions, 400 ms max for celebrations (confetti may run longer but never blocks input).
- Respect Reduce Motion: replace movement with fades, stop auto-rotating 3D, keep haptics.
- Animate only `transform` and `opacity` on the UI thread (Reanimated worklets); 60 fps target, no layout thrash.
- Celebrations are rationed: big ones for PRs, levels and streak milestones only, so they keep their meaning.

## Maintainability

Code is written for the next person to change it safely: consistent names, strict types, automatic formatting, tests on the logic that matters, and small reviewed PRs.

### Naming (MUST)

| Thing | Convention | Example |
| --- | --- | --- |
| Components, types, interfaces | PascalCase | `RestTimer`, `WorkoutSet` |
| Hooks | `use` + noun/verb | `useActiveWorkout`, `useLogMeal` |
| Functions, variables | camelCase, verb for functions | `calcCalorieTarget`, `isResting` |
| Booleans | `is`/`has`/`can`/`should` prefix | `hasProAccess` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_DAILY_REMINDERS = 2` |
| Files | kebab-case; component files match export | `rest-timer.tsx` exports `RestTimer` |
| DB tables and columns | snake_case, plural tables | `workout_sets.weight_kg` |
| Events (analytics) | `object_action`, past tense | `workout_completed`, `meal_logged` |
| Units | put the unit in the name | `weightKg`, `durationSec`, `distanceM` |

Use the domain words from the product plan (session, set, program, plan, check-in, readiness), and the same word for the same thing everywhere. Store weights in kg and distances in metres; convert only at display time.

### TypeScript, lint and format (MUST, CI-enforced)

- `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` on.
- ESLint with `typescript-eslint` strict, `react-hooks`, `jsx-a11y`/`react-native-a11y`, `import` boundaries, and `no-restricted-syntax` for hex colours and `console.log`.
- Prettier formats; nobody argues about style in review.
- Validate all external data (API, DB, storage, deep links) with Zod at the boundary; trust types inside.
- Prefer `type` unions and discriminated unions for states: `{ status: 'loading' } | { status: 'error', error } | { status: 'ready', data }`.

### Testing (MUST)

| Level | Tool | What | Bar |
| --- | --- | --- | --- |
| Unit | Jest | `packages/core`: XP, streaks, calorie targets, plan adaptation, PR detection, unit conversion | 90%+ line coverage on `core` |
| Component | React Native Testing Library | Shared `ui` components and feature components: states and interactions, queried by role/label | Every shared component |
| Database | pgTAP or SQL tests | Every RLS policy: user A cannot read or write user B's rows | Every table |
| Edge Functions | Deno test | Input validation, auth, guardrails, AI output parsing (with recorded fixtures) | Every function |
| E2E | Maestro | Onboarding, do today's workout (incl. offline), log a meal, purchase Pro (sandbox) | Run on every release branch |
| AI evals | Prompt eval set | Safety cases (chest pain, extreme diets), plan quality, tone | Run when prompts change |

Test behaviour, not implementation. A bug fix ships with a test that fails without the fix.

### Docs (SHOULD)

- `README.md` per app and package: what it is, how to run it, how to test it.
- ADRs (`docs/adr/NNN-title.md`) for every decision that is costly to reverse: styling library, offline store, state machine library.
- TSDoc on every exported function in `packages/core` and every shared component prop that is not obvious.
- Comments explain *why*, not *what*. Link the source for fitness formulas (for example Mifflin-St Jeor for BMR).

### Git and code review (MUST)

- Trunk-based: short-lived branches off `main`, named `feat/`, `fix/`, `chore/` + short description.
- Conventional Commits (`feat(nutrition): add barcode scan`); a changelog is generated from them.
- PRs under ~400 changed lines, one concern each, with screenshots or a video for any UI change (light, dark, large text).
- CI must pass: typecheck, lint, unit and component tests, DB type drift check, bundle size check.
- At least one approval. Reviewer checks: layer and import rules, tokens only, accessibility labels, loading/empty/error states, tests, analytics event, i18n keys, no secrets.
- `main` is always releasable; unfinished work hides behind feature flags.

## Scalability and performance

Scale comes from boundaries that let features grow independently and from budgets checked in CI, not from early infrastructure. These targets assume a mid-range Android phone (for example a 2022 Samsung A-series), which matters for the Pakistani and regional audience.

### Performance budgets (MUST)

| Metric | Budget |
| --- | --- |
| Cold start to interactive Today screen | under 2.5 s on a mid-range Android |
| Tap to visual feedback | under 100 ms (optimistic UI) |
| Screen transitions and animations | 60 fps, no dropped frames in the workout player |
| JS bundle (mobile, initial) | tracked per PR; fail on more than 5% growth without a reason |
| 3D body model | under 3 MB glTF (Draco/Meshopt compressed), loaded lazily |
| Exercise demo clip | under 1 MB each, streamed and cached |
| API p95 (Edge Functions, non-AI) | under 300 ms |
| AI coach first token | under 2 s (stream responses) |

### Client rules

- Lists use `FlashList` with stable keys and memoised rows. No `ScrollView` over unbounded data.
- Lazy-load heavy features (3D, camera, charts) on first use.
- Images through `expo-image` with caching and sized thumbnails from Supabase Storage transforms.
- Memoise only where a profiler shows a problem; measure with React DevTools Profiler and Flashlight.
- Paginate all history (workouts, meals, coach chat) with cursor pagination.

### Backend rules

- Index every foreign key and every column used in a `where` or `order by` (`user_id, date` composites for logs).
- Heavy aggregates (weekly summaries, heat maps, leaderboards) are computed by scheduled jobs or materialised views, not on every request.
- Store large media in Storage; tables keep only paths.
- Every external call (Claude, food DB, wearables) has a timeout, retry with backoff, and a cached or rule-based fallback.
- Use queues (pgmq or scheduled functions) for slow work such as meal photo analysis and weekly plan adaptation.
- Cost controls: per-user AI quotas by tier, Haiku for quick tasks, prompt caching, and a daily cost alert.

### Growing the codebase

- New product area = new feature folder with its own `index.ts`; no edits to other features needed.
- Shared code moves to a package only on the second consumer.
- Web (Next.js) reuses `core`, `api`, `ui` tokens and `i18n`; only screens are rewritten.
- Versioned API contracts: Edge Function payloads are Zod schemas in `packages/api`; breaking changes get a new version because old app builds stay in the wild.
- Over-the-air updates (EAS Update) only for JS changes compatible with the installed native build; use runtime versions to enforce this.

## Error handling, security and privacy

Health data is sensitive, so security is a default, not a feature: secrets stay on the server, every row is locked to its owner, and every failure is caught, reported and explained kindly.

### Error handling (MUST)

- Errors are typed: `AppError` with a `code` (`network`, `auth`, `validation`, `not_found`, `quota`, `unknown`), a user message key and the original cause.
- Repositories convert raw errors to `AppError`; UI never inspects Supabase or HTTP errors.
- Expected failures (offline, quota reached) are values handled in the UI, not exceptions. Unexpected ones go to Sentry with user ID hash, feature and release.
- Each tab and the workout player has its own error boundary with a retry; one broken chart never crashes the app.
- Every screen designs four states: loading (skeleton), empty, error (with retry), success. Reviewers reject PRs missing one.
- Retries: queries retry 2 times with backoff; mutations in the offline queue retry until success or a non-retryable error.
- Never log health values, meal photos, messages or tokens. Scrub PII in Sentry `beforeSend`.

### Security (MUST)

- **RLS on every table**, enabled in the migration that creates the table; default deny. Policies use `auth.uid() = user_id`. A CI test proves cross-user access fails.
- **Secrets** (Claude, RevenueCat, food DB, service role key) live only in Edge Function environment variables. The app ships only the Supabase anon key. Secret scanning (gitleaks) runs in CI.
- **Auth**: Supabase Auth with Apple, Google and email OTP. Tokens stored in `expo-secure-store`, never AsyncStorage.
- **Input validation** with Zod on every Edge Function and deep link; parameterised queries only.
- **Subscriptions** are verified server-side from RevenueCat webhooks; the client never decides entitlement on its own for paid server features (AI coach).
- **AI safety**: treat user messages and meal photos as untrusted input to the model; never let model output run queries, set calorie targets below the floor, or change plans without the user accepting.
- **Dependencies**: Renovate for updates, `pnpm audit` in CI, pin native modules to Expo SDK-compatible versions.
- **Transport and storage**: HTTPS only; private Storage buckets with signed URLs for progress photos.

### Privacy (MUST)

- Explicit consent screens before reading HealthKit/Health Connect, camera, location and notifications, each explaining the benefit in one sentence.
- Collect the minimum: sex and birth year are optional; ask for data in context, when it is needed.
- Users can export all their data (JSON/CSV) and delete their account and all data from settings, in line with Apple, Google health data policies and GDPR.
- HealthKit data is never used for advertising or sold, and never sent to analytics. Analytics events carry no health values.
- Progress photos are private by default and never used to train models.
- Data retention: logs and analytics events have a defined retention period documented in `docs/privacy.md`.

## Definition of done

A feature is done only when every box below is ticked in its PR. Copy this list into the PR template.

- [ ] Follows layer and import rules; no Supabase or SDK imports in UI
- [ ] Uses `packages/ui` components and tokens only; works in light and dark
- [ ] Loading, empty, error and success states designed and built
- [ ] Accessibility: labels and roles, 48 dp targets, 200% font scale, screen reader pass, contrast checked
- [ ] All copy in i18n (en + ur), RTL layout checked
- [ ] Works offline or fails gracefully with a kind message
- [ ] Unit tests for new `core` logic; component tests for new shared components; RLS test for new tables
- [ ] Analytics event added to the typed catalogue (no health values)
- [ ] Behind a feature flag if not ready for everyone
- [ ] Performance budgets met (no new jank in the profiler, bundle growth explained)
- [ ] Screenshots or video in the PR; docs or ADR updated if behaviour or architecture changed

## Short version for CLAUDE.md or project instructions

The 36 lines below condense the whole rulebook. They are the repo's root [`CLAUDE.md`](../CLAUDE.md); keep the two in sync.
