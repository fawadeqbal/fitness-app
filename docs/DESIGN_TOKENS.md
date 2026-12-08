# Design tokens and visual language

Source of truth: [`packages/ui/src/tokens`](../packages/ui/src/tokens). This doc explains the values; if the two disagree, the code wins and this doc gets fixed. Styling library: Unistyles 3 ([ADR-001](adr/001-styling-and-design-system.md)).

## Visual language

The app should feel like a friendly coach, not a spreadsheet or a drill sergeant. Four ideas drive every token:

- **Image-led, dark first.** The brand accent is coral (the Move colour family): primary actions, focus, links and tags. Cards lead with the move's 3D picture on a dark stage (`apps/mobile/assets/exercises`, rendered by `packages/body3d/scripts/render-thumbnails.mjs`). The violet stays in the logo only. Red is kept for danger and destructive actions only, never for a missed goal.
- **Colour means a pillar.** Coral is Move, green is Eat, sky blue is Drink, amber is XP and streaks. The same hue is used for a pillar everywhere: ring, chip, chart and icon.
- **Big, glanceable numbers.** Tabular figures in large sizes so timers and reps can be read mid-set at arm's length.
- **Soft, round shapes.** Pill buttons and chips, 16 dp card corners, generous spacing. Nothing sharp or crowded.

## How to use tokens

Components read tokens from the theme; feature code uses components and passes variants.

```ts
// packages/ui only
const styles = StyleSheet.create((theme) => ({
  card: {
    backgroundColor: theme.color.bg.surface,
    borderRadius: theme.radius.lg,
    padding: theme.space.lg,
    boxShadow: theme.elevation[1],
  },
}));
```

```tsx
// feature code
<Card>
  <Text variant="title">{t('today.workout.title')}</Text>
  <Button variant="primary" onPress={onStart}>{t('today.workout.start')}</Button>
</Card>
```

- Don't: `color: '#593EC7'`, `padding: 13`, `fontSize: 17`, `palette.violet[700]` in a component.
- Do: `theme.color.brand.solid`, `theme.space.md`, `<Text variant="body">`.
- Only `color-themes.ts` reads the primitive `palette`. Everything else uses semantic tokens.
- New token? Add it to both themes (the `ColorTokens` type forces this) and add its contrast pair to `__tests__/contrast.test.ts`.

## Colour

### Primitive palette

Seven ramps generated in OKLCH so each step has the same perceived lightness across hues, then clipped to sRGB. Steps run 50 (lightest) to 950 (darkest); `slate` also has 0 (white) and 1000.

| Ramp | Role | 100 | 300 | 500 | 700 | 900 |
| --- | --- | --- | --- | --- | --- | --- |
| `slate` | Neutrals: text, surfaces, borders | `#E9EBEF` | `#BABEC4` | `#898C92` | `#5B5E63` | `#303338` |
| `violet` | Brand: primary actions, focus, links, coach | `#E8E9FF` | `#B6B4FF` | `#8472FE` | `#593EC7` | `#30246C` |
| `coral` | Move ring, workouts, muscle heat | `#FFE4DE` | `#FFA28A` | `#E8542F` | `#A72800` | `#5F1200` |
| `green` | Eat ring, nutrition, success | `#BAFFC7` | `#5EDB81` | `#17A750` | `#007131` | `#003F18` |
| `sky` | Drink ring, water, info | `#D6EFFF` | `#69CAFF` | `#0097D2` | `#00658E` | `#003850` |
| `amber` | XP, streaks, badges, warning | `#FFE9BB` | `#EDB417` | `#B08400` | `#775800` | `#423000` |
| `red` | Danger and destructive only | `#FFE4E1` | `#FFA098` | `#ED4A49` | `#B2001B` | `#62090F` |

### Semantic tokens

| Group | Tokens | Light | Dark |
| --- | --- | --- | --- |
| `bg` | `canvas`, `surface`, `raised`, `sunken`, `inverse`, `scrim` | slate 50, white, white + shadow, slate 100 | slate 1000, 950, 900 (depth by lightness) |
| `text` | `primary`, `secondary`, `tertiary`, `inverse`, `onBrand`, `link`, `disabled` | slate 950 / 800 / 700, coral 700 link | slate 50 / 300 / 400, coral 300 link |
| `border` | `subtle`, `strong`, `focus` | slate 200, slate 500, coral 600 | slate 800, slate 600, coral 400 |
| `brand` | `solid`, `solidPressed`, `soft`, `onSoft` | coral 600 with white text | coral 400 with near-black text; soft is coral 950 with coral 300 text (tags) |
| `accent` | `move`, `eat`, `drink`, `xp` and each `…Soft` / `on…Soft` | coral 500, green 600, sky 600, amber 300 | coral 400, green 400, sky 400, amber 300 |
| `status` | `success`, `warning`, `danger`, `info`, each with `…Soft` / `on…Soft`; `onDanger` | 700 steps on white | 200 to 300 steps on dark |
| `heat` | 5 steps, 0 = not trained this week | slate 200, then coral 100 → 700 | slate 800, then coral 900 → 300 |
| `spotlight` | `gradient`, `solid`, `text`, `textSoft`, `tint` | slate 900 → 1000, white text, slate 200 soft text, 14% white tint | the same: the dark stage in both themes |

Dark mode is not inverted light mode: surfaces get lighter as they rise, and accents move up the ramp so they stay vivid without glowing.

### Contrast (checked in CI)

`packages/ui/src/tokens/__tests__/contrast.test.ts` checks 30 pairs in each theme (60 in total, all passing). Text needs 4.5:1; rings, icons, focus rings and control borders need 3:1. A sample:

| Pair | Light | Dark |
| --- | --- | --- |
| `text.primary` on `bg.surface` | 16.5:1 | 15.4:1 |
| `text.secondary` on `bg.surface` | 9.2:1 | 8.8:1 |
| `text.tertiary` on `bg.canvas` | 6.1:1 | 7.7:1 |
| `text.onBrand` on `brand.solid` | 7.1:1 | 7.4:1 |
| `accent.move` ring on `bg.surface` | 3.7:1 | 6.2:1 |
| `accent.eat` ring on `bg.surface` | 4.4:1 | 7.1:1 |
| `accent.drink` ring on `bg.surface` | 4.6:1 | 6.8:1 |
| `accent.onXp` on `accent.xp` | 8.7:1 | 10.2:1 |
| `status.danger` on `bg.surface` | 7.2:1 | 8.4:1 |

Accent colours are for graphics (rings, bars, icons). Text in a pillar colour uses the `on…Soft` token on its `…Soft` background, or a `status` token.

### Never colour alone

- Rings carry an icon and a numeric label ("1,240 / 2,000 kcal").
- The muscle heat map pairs colour with a label on tap, a legend with words ("Not yet", "Light", "Solid", "Hard", "Max"), and a hatch pattern on untrained muscles. The searchable muscle list is the accessible alternative.
- Status messages always have an icon and text.

## Typography

Three open-source families (SIL Open Font License), loaded with `expo-font`:

- **Plus Jakarta Sans** (Bold, ExtraBold) for `display`, `headline`, `title`. Rounded and friendly.
- **Inter** (Regular, Medium, SemiBold, Bold) for body, labels and every number, using tabular figures so a ticking timer does not shift.
- **Noto Nastaliq Urdu** (Regular, Bold) when the locale is Urdu.

| Variant | Font | Size / line (dp) | Max scale | Use |
| --- | --- | --- | --- | --- |
| `display` | Jakarta ExtraBold | 32 / 40 | 1.5x | Plan reveal, finish screen headline |
| `displaySoft` | Jakarta Bold | 32 / 40 | 1.5x | Full-screen hello (onboarding welcome) |
| `stepTitle` | Jakarta Bold | 26 / 32 | 1.75x | One-question flow titles (onboarding steps) |
| `tileTitle` | Jakarta Bold | 17 / 22 | 2x | Choice tile titles (goal picker) |
| `headline` | Jakarta Bold | 24 / 32 | 1.75x | Screen titles |
| `title` | Jakarta Bold | 20 / 28 | 2x | Card and section titles |
| `bodyLarge` | Inter Regular | 18 / 26 | 2x | Coach messages, onboarding copy |
| `body` | Inter Regular | 16 / 24 | 2x | Default text |
| `bodyStrong` | Inter SemiBold | 16 / 24 | 2x | Emphasis, list item titles |
| `label` | Inter Medium | 14 / 20 | 2x | Buttons, chips, form labels |
| `caption` | Inter Regular | 13 / 18 | 2x | Meta text, timestamps (never the only place key info appears) |
| `footnote`, `footnoteStrong` | Inter Regular / SemiBold | 13 / 18 | 2x | Notes under tile titles, equipment labels |
| `numericDisplay` | Jakarta ExtraBold, tabular | 24 / 30 | 1.5x | Slider readouts (age, height, weight) |
| `numericM` | Inter Bold, tabular | 24 / 28 | 2x | Inline stats: reps, kg, kcal |
| `numericL` | Inter Bold, tabular | 40 / 44 | 1.5x | Weight and reps in the workout player |
| `numericXL` | Inter Bold, tabular | 72 / 76 | 1.25x | Rest timer and countdown |

- **Font scaling:** body styles reach 200% (WCAG 1.4.4). Display and numeric styles are already large, so they scale less to avoid clipping; layouts must still wrap at the largest system size.
- **Urdu:** the `Text` primitive swaps to Nastaliq and multiplies line height by 1.6 (`scriptOverrides.ur`), because Nastaliq clips at Latin line heights. Numbers stay in Inter. Layouts use `start` / `end`, never `left` / `right`.

## Spacing, radius and size

4-pt grid, named by size so the scale can stretch without renaming.

| Token | `none` | `xxs` | `xs` | `sm` | `md` | `lg` | `xl` | `2xl` | `3xl` | `4xl` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `space` (dp) | 0 | 2 | 4 | 8 | 12 | 16 | 24 | 32 | 48 | 64 |

- Screen gutter: `lg` (16). Gap between cards: `md` (12). Card padding: `lg`. Section gap: `xl` (24).
- `xxs` is for hairline gaps (icon and badge) only.

| Token | `none` | `sm` | `md` | `lg` | `row` | `card` | `sheet` | `full` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `radius` (dp) | 0 | 8 | 14 | 16 | 20 | 24 | 32 | 9999 |

One radius family (design system v2), picked by element type, never by eye: tags `sm`; fields, keys and small wells `md`; thumbnails `lg`; list rows, exercise rows, stat, choice, play and badge tiles `row`; cards, steppers, the 3D stage and state views `card`; bottom sheets (top edge) and dialogs `sheet`; buttons, chips, pills, avatars and the tab bar `full`. `xl` (24) is kept only as a deprecated alias of `card`.

Every surface with `row`, `card` or `sheet` corners also sets `borderCurve: 'continuous'` (squircle corners on iOS, ignored elsewhere) so large rounded shapes feel soft rather than drawn with a compass.

Every pressable surface (buttons, chips, list rows, exercise rows) scales to `motion.pressScale` (0.97) while pressed, together with its pressed colour, so a tap always answers under the finger.

| `size` token | Value (dp) | Rule |
| --- | --- | --- |
| `touchMin` | 48 | Every control, including icon buttons (use hit slop if the visual is smaller) |
| `touchPlayer` | 64 | Secondary actions in the workout player (+15 s, Skip rest, steppers), in the bottom third of the screen |
| `buttonHero` | 72 | The one hero action in the player (`Button size="hero"`: Start, Log set), across the thumb zone |
| `restRing` | diameter 200, stroke 12 | `RestRing` in the player: blue while resting, orange with "Get ready" in the last `REST_ENDING_SEC` (10) seconds |
| `icon` | sm 16, md 20, lg 24, tile 28, xl 32, hero 52, jumbo 56 | 24 is the default; `tile` for equipment squares |
| `avatar` | sm 32, md 40, lg 56, xl 96, xxl 112, hero 120 | xl is the profile and evolving avatar; xxl the first-win badge; hero the welcome coach mark |
| `iconWell` | 44 | Round icon well on a choice tile |
| `gutterWide` | 24 | Side margin of focused flows (`Screen layout="focused"`, onboarding) |
| `tile` | goal 144, wide 96, square 96, day 80 | Minimum heights of choice tiles and weekday toggles |
| `slider` | track 6, thumb 20 | The control itself stays 48 tall |
| `aside` | 112 | Narrow column beside a form (`AsideLayout`) |
| `border` | hairline 1, thick 2, focusRing 3 | Focus ring uses `border.focus` with a 2 dp offset |
| `scrubThumb` | 20 | The handle on a scrubber; the whole 48 dp row takes the touch |
| `bodyMap` | xs 52, card 132, sm 200, md 300, lg 340 | Heights of the 2D muscle map: xs in rows and the player, card in the guide and Today, md on the Train tab |
| `tabBar` | height 68, item 56, indicator 56 × 30 | The floating tab bar: one card 12 dp from the sides, the current tab with a soft brand pill behind a filled icon and a bold label. Labels always show. A running workout joins the same card as a row on top |
| `playTile` | width 156, art 112 | A quick-workout tile in a `Rail`: the body well on top, name, length and a round play mark |
| `dayDot` | 40 | One day in the `WeekStrip`, at most; shrinks to fit seven on narrow phones |
| `metricTileMin` | 148 | Narrowest `MetricTile`; below it `MetricGrid` shows one tile per row |
| `planDay` | date 36, mark 6 | `WeekDayPicker`: the date circle and the planned marks under it |
| `grabber` | 36 × 5 | The handle on top of a `BottomSheet` |
| `gauge` | diameter 232, stroke 18 | The half-circle calories gauge on Eat (`ArcGauge`) |
| `macroRing` | diameter 64, stroke 8 | One ring per macro under the gauge (`MiniRing`) |
| `sparkline` | 64 × 30 | The 7-day mini chart in the corner of a `MetricTile` (`Sparkline`): bars for daily totals, a line for readings like weight |
| `activityRings` | diameter 132, stroke 15 | Today's Activity rings: Move (kcal), Exercise (min), Steps |
| `miniRings` | diameter 28, stroke 4 | One day's rings in the Activity card's week strip |
| `caloriesRing` | diameter 120, stroke 14 | The calories-left ring on Eat |
| `waterCup` | 30 | One cup in the water row on Eat (`WaterCups`) |
| `settingsIcon` | 30 | The coloured icon square in an iOS Settings style row |
| `illustration` | md 150, hero 190 | Drawn scenes: empty states and cards (`md`), the finish-screen medal (`hero`) |

Breakpoints (window width): `xs` 0, `sm` 360, `md` 600 (tablet), `lg` 1024, `xl` 1280 (web). Phones are the default.

## Motion

Motion explains or celebrates; it never delays a task. Animate only `transform` and `opacity`, with Reanimated on the UI thread.

| Token | Value | Use |
| --- | --- | --- |
| `duration.fast` | 150 ms | Press feedback, toggles, checkmarks |
| `duration.base` | 250 ms | Screen and sheet transitions, a set sliding to done |
| `duration.slow` | 400 ms | Ring fills, plan reveal steps. Ceiling for anything that blocks input |
| `duration.celebrate` | 1200 ms | Confetti, level-up. Never blocks input |
| `easing.standard` | `cubic-bezier(0.2, 0, 0, 1)` | Most movement |
| `easing.enter` | `cubic-bezier(0, 0, 0, 1)` | Things arriving |
| `easing.exit` | `cubic-bezier(0.3, 0, 1, 1)` | Things leaving |
| `spring.gentle` | damping 26, stiffness 220 | Sheets, cards, drag release (no overshoot) |
| `spring.snappy` | damping 18, stiffness 320, mass 0.8 | Set completion tick, chips popping in |
| `spring.bouncy` | damping 10, stiffness 180 | XP burst and badge reveal only |
| `pressScale` | 0.97 | Pressed controls |

**Reduce Motion:** movement becomes a `duration.fast` cross-fade, springs are skipped, the 3D body stops auto-rotating and confetti becomes a static badge. Haptics stay.

**Entrances (`packages/ui/src/motion`):** rings sweep in and a closed ring pops slightly past full size, week bars grow up from the baseline one after another, charts fade in, the calories number and finish-screen stats roll up from zero, a logged set's check pops in, and the finish medal pops while confetti falls. Each plays once, on mount, with the native driver. The shell reads the Reduce Motion setting at launch (`primeReduceMotion`); until it is known to be off, and in tests, every component renders straight in its final state.

## Elevation and layering

| Level | Use | Light | Dark |
| --- | --- | --- | --- |
| 0 | Flat content on canvas | none | none |
| 1 | Cards | a 1 dp contact shadow plus a wide, faint 16 dp ambient one | `bg.raised` surface, faint shadow |
| 2 | Sticky bars, floating buttons | 4 to 8 dp shadow | lighter surface + shadow |
| 3 | Sheets, menus, toasts | 12 to 24 dp shadow | lighter surface + shadow |

Shadows are React Native `boxShadow` strings (New Architecture). `zIndex`: `base` 0, `sticky` 10, `overlay` 100, `sheet` 200, `toast` 300, `celebration` 400 (celebrations never take touches). `opacity.disabled` is 0.4.

## Core components

Built in `packages/ui`, each with a story (all variants, light and dark, large text, RTL) and an RNTL test. "Base" names the headless primitive or library underneath.

### Primitives (the only code that touches raw styles)

| Component | Base | Notes |
| --- | --- | --- |
| `Box`, `Stack` (`HStack`, `VStack`) | `View` | Spacing and surface props take tokens only (`gap="md"`, `bg="surface"`) |
| `Text` | `Text` | `variant` from the type scale, `tone` from text tokens; handles Urdu font and line height |
| `Icon` | `lucide-react-native` | Sizes from `size.icon`; decorative icons hidden from screen readers |
| `Pressable` | `Pressable` + Reanimated | Press scale, haptics hook, 48 dp minimum hit area, focus ring |

### Components

| Component | Base | Variants and notes |
| --- | --- | --- |
| `Button` | `Pressable` | `primary`, `secondary`, `ghost`, `danger`; sizes `md`, `lg`, `player` (64 dp); loading state |
| `IconButton` | `Pressable` | Required `accessibilityLabel` |
| `Card` | `Box` | `elevated`, `outlined`, `tinted` (pillar colour soft bg) |
| `Chip` | `@rn-primitives/toggle` | Filter and choice chips, with selected state announced |
| `TextField`, `NumberField` | `TextInput` | Label, helper, error; numeric keyboard; unit suffix (kg / lb from user settings) |
| `Stepper` | `Pressable` | Plus / minus for reps and weight; long-press repeat |
| `Slider` | `@rn-primitives/slider` | Portion size, check-in sliders; announces value |
| `Switch`, `Checkbox`, `RadioGroup` | `@rn-primitives/*` | |
| `SegmentedControl`, `Tabs` | `@rn-primitives/tabs` | |
| `Sheet` | `@gorhom/bottom-sheet` | Default container for secondary flows |
| `Dialog` | `@rn-primitives/alert-dialog` | Destructive confirmations only |
| `Toast` | Reanimated | Undo for 5 s on every log and delete |
| `ProgressRing` | `react-native-svg` + Reanimated | Move, Eat, Drink rings; value label always visible |
| `ProgressBar` | `@rn-primitives/progress` | Macros, plan progress |
| `Avatar`, `Badge` | `@rn-primitives/avatar` | |
| `Skeleton` | Reanimated | Loading state; shimmer off under Reduce Motion |
| `EmptyState`, `ErrorState` | `Box` | Illustration, kind copy, one action; error has Retry |
| `Tooltip` | `@rn-primitives/tooltip` | Tap-to-learn jargon (RPE, 1RM) |

### Fitness patterns (data-agnostic, plain props)

`SpotlightCard` (Today's one main action, on `spotlight`; buttons use the `spotlight` and `spotlightTint` variants), `WeekStrip`, `SetChips`, `BottomSheet` (area lists over the muscle map), `BodyMap` in `area` mode (selected area filled and ringed, so it never relies on colour alone), `ExerciseCard`, `SetRow`, `RestTimer`, `WorkoutPlayerControls`, `MacroBar`, `WaterGlass`, `StreakBadge`, `XpBurst`, `LevelProgress`, `CoachBubble`, `QuickReplyChips`, `PlanChangeCard`, `CheckInSlider`, `MuscleHeatLegend`.

## Web apps (admin panel, marketing site)

The web apps read the same tokens as CSS custom properties from `packages/ui/src/tokens/css-variables.ts`: `--color-<group>-<name>`, `--color-heat-<n>`, `--space-<key>`, `--radius-<key>`, `--text-<style>-size|line`, `--duration-<key>`, `--easing-<key>` and `--elevation-<level>`. Features use CSS Modules with these variables and never hex colours or inline styles (ESLint).

The marketing site adds layout tokens in `apps/site/src/styles/globals.css`: page width and padding, section rhythm, card padding and radius, and a fluid type scale (`--fluid-display`, `--fluid-headline`, `--fluid-title`, `--fluid-lead`, `--fluid-body`). They scale with the page width (container units) and are clamped in rem, so they also follow the browser's font size. Container breakpoints: 64rem (tablet), 56.25rem (menu folds), 37.5rem (phone).

## Open items

- Validate Noto Nastaliq Urdu sizes and the 1.6 line-height multiplier with Urdu readers in the prototype; fall back to a Naskh face for dense UI only if testing shows clipping.
- Export tokens to Figma variables (light and dark modes) when design work starts.
- Pick the illustration and Lottie/Rive style for empty states and celebrations once the coach character is designed.
