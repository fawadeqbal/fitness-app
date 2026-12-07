# Clickable prototype (throwaway)

A clickable prototype of the mobile app and the admin panel, built to test the look, the body map and the core flows before any real app code is written. Everything runs on sample data in the browser: no backend, no accounts, no network calls.

**This is not the app.** It deliberately skips most of the engineering rules (no i18n, no repositories, no tests) because it will be thrown away once the flows are agreed. The real app lives in `apps/mobile` and `apps/web` and follows `docs/ENGINEERING_RULES.md`.

## What's in it

**Mobile app** (inside a phone frame on desktop, full screen on a phone)

- Onboarding: welcome from Max, goal, about you (with a body that reshapes), experience and equipment, schedule, focus and injury marking on the body, food style and Ramadan mode, devices, animated plan reveal, first-win starter.
- Today: Move, Eat and Drink rings, today's workout (start, preview, move to tomorrow with undo), readiness and mood check-in, daily quests with XP, coach tip.
- Train: tap-a-muscle body map (front and back) with a weekly heat map, muscle sheet listing its moves, programs, and the full exercise library (about 140 moves across strength, cardio, HIIT, plyometrics, mobility, stretching, yoga, Pilates and balance) to browse by type, muscle, movement or equipment and narrow by home, gym or outdoors and level. Exercise guide with the 3D stage, steps, common mistakes, a coach tip and other ways to do the move.
- How it fits (third tab): a bird's-eye map of how admin content, Supabase, the app screens, the plan and the swappable 3D body (free now, Pro later, downloaded once and cached) work together.
- Workout player: sets, reps and weight with 64 dp buttons, rest timer, swap a move, PR toast, end-workout confirm; finish screen with XP, PR, muscles worked and a share card.
- Eat: calories and macros, photo meal logging (snap, AI guess, fix portions), water glass, meal list with remove and undo, Ramadan mode.
- Progress: weight dots with a 7-day trend line, steps, muscle heat map, PRs, badges, progress photos empty state.
- Coach: chat with quick replies, weekly plan-change proposal you accept or undo, safety guardrail on an 800 kcal request, voice mode toggle.
- You: level and evolving avatar, weekly streak with mercy and freezes, challenges and leaderboard, Pro trial, coach style, settings, export data and delete account.

**Admin panel**: overview KPIs and queues, users table with search, filters and a detail drawer (grant Pro, suspend, delete, export), content library (exercises with 3D asset status and an edit drawer, programs, foods review), analytics (retention cohorts, funnel, feature use, AI cost), moderation (AI safety flags and community reports), coach and safety settings (calorie floors, AI caps, models, feature flags).

The "Try a flow" list (or the Flows button on a phone) jumps straight to each key flow from the product plan.

## Look and feel

Colours, type, radii and motion come from the design tokens in ADR-001 (violet brand, coral Move, green Eat, sky Drink, amber XP; Plus Jakarta Sans and Inter), in light and dark. Component patterns are borrowed from the Vibe app and admin: layered surfaces, one glowing gradient pill for the primary action on each screen, quiet translucent secondary pills, a tab bar with a soft pill behind the active icon, Vibe admin's sidebar, stat cards, tone badges and drawers.

## Run it

```bash
cd prototype
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # one self-contained file: dist/index.html
```

## The 3D body

Every body in the prototype (onboarding, Train, exercise guide, workout player, finish, progress, admin) is one shared player in `src/body3d/`. It runs the 3D exercise engine from the project's `prototypes/exercise-3d` and downloads the body once, then keeps it in the browser (IndexedDB), so later visits load it from the device. The 2D body map stands in while it loads and if it fails. Tiny list thumbnails stay 2D.

The body file (`anatomy.json`, about 4.6 MB, the Heatsy Body Model adapted from Z-Anatomy and BodyParts3D, CC BY-SA 4.0) is committed once, at `packages/body3d/models/free-anatomy@2.json`. Copy it to `prototype/public/anatomy.json` before `pnpm dev` or `pnpm build`.
