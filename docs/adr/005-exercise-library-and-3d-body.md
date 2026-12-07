# ADR-005: Exercise library facets and one shared 3D body player

- **Status:** Proposed (accepted when this PR merges)
- **Date:** 2026-12-04
- **Related:** [Product plan](../PRODUCT_PLAN.md) · [ADR-001](001-styling-and-design-system.md) · [ADR-004 admin panel](004-admin-panel.md)

## Decision

1. **The library is data, edited in the admin panel.** Every exercise is one row in `exercises` with its facets as columns: `category` (9 types), `pattern` (18 movements), `kit` (21 items), `places`, `level`, `set_kind`, localized `steps`, `mistakes`, a variation `family` and a `motion_id`. The ids are shared by the database checks and `packages/core/src/library/taxonomy.ts`. The coarse `equipment` class that plans use is always derived from `kit`.
2. **The app reads published rows and keeps a copy.** Network first, then the last copy on the phone (MMKV), then the bundled catalogue (`exercise-catalogue.json`, which also generates the migration seed). Rows that fail to parse are skipped rather than failing the whole library.
3. **One 3D player, in `packages/body3d`.** The three.js engine and player are plain web code. The prototype mounts it directly. The Android app hosts the same page (`dist/body-player.html`, one self-contained file shipped as an asset) in a `react-native-webview`, driven by a small typed protocol (`init`, `scene`, `theme`, `visible` in; `page-ready`, `status`, `pick` out).
4. **Exercises name a motion, not a model.** `motion_id` keys into the player's motion table (`BODY_MOTION_IDS` in core, checked against the player by a test). The free anatomy body (the Heatsy Body Model since `free-anatomy@2`) plays 13 motions today. A Pro rigged body is a new `BodyModel` entry and more motion keys; no screen or row changes.
5. **The body downloads once.** The model (`free-anatomy@2.json`, 4.6 MB; `@1` was 9.1 MB) is published in the public `body-models` bucket. The app downloads it once with `expo-file-system` (to a `.part` file, then moved), keeps it in the app's documents folder, and gives the page the local file. A new version is a new file name.

## Why

- **WebView over a native react-three-fiber port:** one engine, already built and verified in the prototype, renders identically in the prototype, admin and app. A port would double the code that must stay pixel-identical. The cost is a WebView's memory, which the next point bounds.
- **Performance:** only the screen in front owns the live player (`PlayerStage`: newest claim wins, released on blur), so there is at most one WebView and one GL context. The page draws only while something moves (a playing motion, a camera tween or damping), stops entirely in the background, and the page itself is 765 kB (budget 900 kB, checked at build).
- **Accessibility:** the WebView is hidden from screen readers. With TalkBack on, the body is the 2D body map, whose muscles are labelled buttons, so selection works the same way. Reduce Motion stops the motion loop. Every stage has a text label of what it shows.

## Consequences

- Before the first download, offline, or on a model error, people see the 2D body with the download size, progress or a retry. Nothing blocks on the 3D body.
- Health data sources picked in onboarding (Health Connect, Garmin, Strava, Huawei) are recorded as intent only. Reading them (the Health Connect SDK, permissions and consent) is a separate change.
- The body (Heatsy Body Model by DDDEV LTD, adapted from Z-Anatomy and BodyParts3D) is CC BY-SA 4.0: the credit is shown on the exercise guide and kept in `packages/body3d/src/models.ts`.
