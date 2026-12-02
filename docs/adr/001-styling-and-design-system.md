# ADR-001: Styling library and design system

- **Status:** Accepted when this PR merges
- **Date:** 2026-12-02
- **Deciders:** Fawad Iqbal
- **Related:** [Engineering rulebook](../ENGINEERING_RULES.md) · [Design tokens](../DESIGN_TOKENS.md) · [Product plan](../PRODUCT_PLAN.md)

## Decision

Use **Unistyles 3** as the single styling layer, and build our own `packages/ui` component library on top of it. Complex accessible behaviour (dialogs, menus, select, tabs, switch, slider, tooltip) comes from **`@rn-primitives`**, the unstyled, Radix-style primitives that React Native Reusables is built on. We style them with Unistyles; we do not adopt a pre-styled component kit.

Runner-up: NativeWind v5 + React Native Reusables. Choose it instead only if the team decides it wants Tailwind classes everywhere (see "Revisit when").

## Context

The rulebook left the styling library open (Tamagui or NativeWind). What the app needs from it:

- **One token source** for colour, space, radius, type and motion, typed and shared with the Next.js web app later. Feature code must not be able to use raw colours or sizes (rulebook MUST).
- **Light and dark themes** from day one, plus English and Urdu (RTL) with very different type metrics.
- **WCAG 2.2 AA**: labels, roles, focus handling, font scaling to 200%, contrast checked in both themes.
- **Heavy custom motion and visuals**: activity rings, set rows sliding to done, XP bursts, a 3D body map. Motion is Reanimated on the UI thread (rulebook), so the styling layer must not bring a second animation system.
- **Performance on a mid-range Android** (2022 Samsung A-series): under 2.5 s cold start, 60 fps in the workout player.
- **Expo with a dev client**, New Architecture (mandatory from React Native 0.82).
- **Small team**: a decision that is cheap to reverse beats one that is clever.

Most of the UI is domain-specific (rings, `SetRow`, `RestTimer`, `MacroBar`, body map). No off-the-shelf kit has those, so a kit only saves us the ~15 generic components (button, card, sheet, input…), and it brings a visual identity we would then have to undo.

## Options compared

| | **Unistyles 3** (+ `@rn-primitives`) | **NativeWind** (+ React Native Reusables) | **Tamagui 2** | **gluestack-ui 5** | **React Native Paper** |
| --- | --- | --- | --- | --- | --- |
| What it is | Typed `StyleSheet` superset with a C++ core | Tailwind classes compiled to RN styles; Reusables is shadcn-style copy-in components | Style system + optimising compiler + component kit | Copy-in component kit on NativeWind v5 | Material Design 3 component kit |
| Tokens and theming | Typed theme objects: `theme.color.accent.move` autocompletes, typos fail `tsc`. Variants and breakpoints built in | CSS variables in Tailwind config; tokens are strings in `className`, so typos and `p-[13px]` need a Tailwind lint plugin | Excellent typed tokens (`$4`) and nested themes | Tokens in CSS files (Tailwind v4) | MD3 tokens; anything non-Material means fighting the theme |
| Dark mode | `adaptiveThemes`, switch without React re-renders | CSS variables, automatic | Built in | Built in | Built in |
| Accessibility | You own it; `@rn-primitives` supplies roles, focus and keyboard behaviour for complex widgets | Reusables inherits `@rn-primitives` (same base) | Good built-in components | Good, based on its own primitives | Mature, but Material conventions on iOS |
| Animation | None of its own; pairs with Reanimated (our standard) | Tailwind transitions via Reanimated; we would still use Reanimated directly | Own animation drivers (Reanimated, Motion, CSS): a second motion API | Via NativeWind / Reanimated | Built-in Animated API |
| Performance | Style updates in C++, no re-renders on theme or breakpoint change | Build-time compile plus a small runtime | Fast with the compiler; without it, runtime cost | Same as NativeWind | Runtime theming through context |
| Expo fit | Needs a dev client (Nitro Modules) and New Architecture, both already rulebook requirements | v4 stable; v5 at RC targeting Expo SDK 57 | v2 needs RN 0.81+ and React 19; compiler config in a monorepo is the usual pain point | Expo Router template; Next.js support dropped in v5 | Works in Expo Go |
| Web / Next.js later | Web and SSR supported | Strong (Tailwind is native to web) | Strongest (built for universal apps) | Dropped Next.js in v5 | react-native-web only |
| Maintenance health | Steady 3.x releases since 3.0 (2025), MIT, single core maintainer with sponsors | Largest community (~500K weekly downloads); v4→v5 migration underway | Active; v2 shipped in 2026 after a long RC; v3 already planned. Driven mostly by its author | Three majors (v3, v4, v5) in about a year | Long-lived, Callstack-maintained |
| Lock-in if we leave | **Low**: style factories live only in `packages/ui`; plain StyleSheet shape | Medium: `className` strings across every component | **High**: `$` tokens, styled(), compiler and drivers everywhere | Medium-high | High: Material component APIs |

Also looked at: **Uniwind** (Tailwind bindings from the Unistyles author, MIT with a paid Pro tier). Promising but younger than NativeWind; it is the likely route if we ever move to Tailwind syntax while keeping the Unistyles engine.

## Why Unistyles 3

1. **The token rule becomes a type error.** Styles are functions of a typed theme, so `theme.color.acent.move` or a missing dark value fails `tsc`. With class strings, the same guarantee needs extra lint plugins and still allows escape hatches.
2. **Cheapest to reverse.** It is a `StyleSheet.create` superset. If it ever has to go, we rewrite style factories inside `packages/ui`; feature code, which only uses our components, does not change. For a costly-to-reverse decision, that matters more than any single feature.
3. **Fastest where our budget is tightest.** Theme, breakpoint and RTL changes are applied in C++ without React re-renders, which suits low-end Android and the workout player.
4. **One motion system.** Reanimated stays the only animation API; motion tokens in `packages/ui` feed it directly. Tamagui would add its own drivers beside it.
5. **We were going to build the components anyway.** The fitness patterns are ours. For generic widgets, `@rn-primitives` gives accessible behaviour without a look we have to undo, and Reusables' MIT source is a reference implementation.

## Consequences

**We accept:**

- Building ~15 generic components ourselves (listed in [DESIGN_TOKENS.md](../DESIGN_TOKENS.md#core-components)). Estimate: about a week inside the prototype phase, using `@rn-primitives` for the hard ones.
- A single-maintainer dependency. Mitigated by the low lock-in above; NativeWind and Tamagui carry the same risk.
- No Expo Go: Unistyles 3 needs a development build. The rulebook already mandates the dev client.

**Setup (in the scaffold PR, not this one):**

- `packages/ui/src/tokens` (this PR) is the only source of design values. `packages/ui` registers the two themes with Unistyles:

  ```ts
  // packages/ui/src/unistyles.ts (scaffold PR)
  import { StyleSheet } from 'react-native-unistyles';
  import { breakpoints, darkTheme, lightTheme } from './tokens';

  StyleSheet.configure({
    themes: { light: lightTheme, dark: darkTheme },
    breakpoints,
    settings: { adaptiveThemes: true },
  });
  ```

- ESLint: `no-restricted-imports` blocks `react-native-unistyles`, `@rn-primitives/*` and `StyleSheet` from `react-native` outside `packages/ui`. `no-restricted-syntax` bans hex/rgb literals and raw numbers in style objects outside `packages/ui/src/tokens`.
- Other libraries this decision assumes: `@gorhom/bottom-sheet` for sheets, `@shopify/flash-list` for lists, `lucide-react-native` for icons, `expo-font` for the three font families.
- Tokens export to Figma variables (light and dark modes) from the same files once a designer joins, so names match in design and code.

## Revisit when

- Unistyles has no release for 6 months, or does not support a new Expo SDK within a month of its release.
- The web app becomes the main surface and the team prefers Tailwind. Then move to NativeWind v5 (or Uniwind) with Reusables; the move is bounded to `packages/ui`.

## Sources

- [React Native styling in 2026: NativeWind vs Unistyles vs Tamagui](https://reactnativerelay.com/article/react-native-styling-2026-nativewind-unistyles-tamagui-compared) (React Native Relay, revised June 2026)
- [Unistyles 3.0: beyond React Native StyleSheet](https://expo.dev/blog/unistyles-3-0-beyond-react-native-stylesheet) (Expo blog) and the [Unistyles README](https://github.com/jpudysz/react-native-unistyles)
- [Nativewind 5.0 release plan and checklist](https://github.com/nativewind/nativewind/discussions/1818)
- [Tamagui: version two](https://tamagui.dev/blog/version-two)
- [gluestack-ui v5 stable release](https://gluestack.io/blogs/gluestack-ui-v5-stable-release)
- [React Native Reusables](https://www.reactnativereusables.com) and [Uniwind](https://github.com/uni-stack/uniwind)
