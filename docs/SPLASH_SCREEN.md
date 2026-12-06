# Launch splash

The first thing anyone sees: the Disc logo (a solid disc cut by the pulse line) on the brand violet. It hides the boot (fonts, sign-in check, profile download) without ever showing a blank screen, and leaves as soon as the app is ready.

- Machine (pure, 100% tested): [`packages/core/src/app/splash-machine.ts`](../packages/core/src/app/splash-machine.ts)
- Picture and motion: [`packages/ui/src/brand/splash-stage.tsx`](../packages/ui/src/brand/splash-stage.tsx), logo in [`brand-mark.tsx`](../packages/ui/src/brand/brand-mark.tsx)
- Wiring: [`apps/mobile/src/features/shell/components/launch-splash.tsx`](../apps/mobile/src/features/shell/components/launch-splash.tsx), native splash adapter in [`lib/splash-screen.ts`](../apps/mobile/src/lib/splash-screen.ts)
- Native splash and app icon: `apps/mobile/app.json`, assets in `apps/mobile/assets/brand/`

## State machine

![Splash state machine](splash-state-machine.svg)

The same machine in Mermaid (renders on GitHub):

```mermaid
stateDiagram-v2
    direction LR
    [*] --> native: app launched
    native --> intro: NATIVE_HIDDEN
    intro --> exiting: INTRO_DONE [app ready]
    intro --> waiting: INTRO_DONE [not ready]
    waiting --> exiting: APP_READY
    waiting --> slow: TIMED_OUT (6 s)
    slow --> exiting: APP_READY
    exiting --> done: EXIT_DONE
    done --> [*]

    note right of native
        APP_READY in native or intro is
        remembered (isAppReady), never
        cuts the intro short
    end note
```

| State | On screen | Leaves when |
| --- | --- | --- |
| `native` | The OS splash (Android 12+ splash API): logo on violet, while fonts load. | The in-app splash has drawn its first frame (same picture) and the native one is hidden: `NATIVE_HIDDEN`. |
| `intro` | In-app splash. The mark beats once: it swells slightly and settles (400 ms + 250 ms). | The intro finishes: `INTRO_DONE`. Goes to `exiting` if the app is already ready, else `waiting`. |
| `waiting` | The mark beats softly (about 50 a minute) while sign-in or the profile loads. | `APP_READY` (the first screen tree mounted), or 6 s pass: `TIMED_OUT`. |
| `slow` | Same, plus a kind line: "Still getting things ready…", announced politely to screen readers. | `APP_READY`. |
| `exiting` | The splash fades out and the logo grows slightly (250 ms). Touches pass through. | The fade finishes: `EXIT_DONE`. |
| `done` | Nothing; the splash is unmounted for this launch. | Final. |

Events nobody expects in a state (for example `TIMED_OUT` during the intro) are ignored, and the reducer returns the same object, so nothing re-renders.

## Who sends what

| Event | Sent by |
| --- | --- |
| `NATIVE_HIDDEN` | `LaunchSplash`, after the stage's first layout and `SplashScreen.hideAsync()` |
| `INTRO_DONE`, `EXIT_DONE` | `SplashStage` when its animation completes (at once with Reduce Motion) |
| `TIMED_OUT` | `LaunchSplash`, a timer that runs only in `waiting` (`SPLASH_SLOW_AFTER_MS`) |
| `APP_READY` | `useMarkAppReady()` in the root navigator, once sign-in (and the profile, when signed in) has resolved |

## Rules it follows

- **No blank frames.** `preventAutoHideAsync()` runs at startup; the native splash hides only after the in-app one has painted the same picture. A unit test keeps `app.json` (`imageWidth`, `backgroundColor`) equal to the `size.splashMark` and `color.brandMark.field` tokens.
- **Motion tokens, transform and opacity only.** Durations come from `duration.slow`, `duration.base` and `duration.fast`. With Reduce Motion the intro is skipped and the exit is a 150 ms fade.
- **Accessible.** The logo is one image labelled with the app name (en and ur); the slow message is a polite live region. Contrast of the mark on the field and of the message text is checked in CI with the other token pairs.
- **Never stuck.** Fonts that fail fall back to system fonts, and the splash leaves as soon as the navigator mounts, whatever state sign-in ends in; screens own their own loading and error states after that.
