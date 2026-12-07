# Releasing the Android app

The workflow `.github/workflows/android-release.yml` builds a release APK with a local
Gradle build (`expo prebuild` + `./gradlew assembleRelease`), so no EAS account is needed.

## How to cut a release

- **From a tag:** `git tag v0.1.0 && git push origin v0.1.0`. The APK is attached to the
  GitHub Release named after the tag.
- **By hand:** Actions → _Android release_ → _Run workflow_. The release is tagged
  `v<app.json version>-build.<run number>` and marked as a pre-release by default.
- **Pull requests** that change the workflow, `apps/mobile/app.json` or
  `apps/mobile/package.json` build the APK and upload it as a workflow artifact only, so native
  changes are checked before they merge.

## Health Connect

The app reads activity (steps, distance, active and total calories, exercise, floors), sleep,
vitals (heart rate, resting heart rate, blood oxygen, breathing rate, blood pressure), body
(weight, body fat) and nutrition (food energy, hydration) from Health Connect: read only, on
the device, after the person taps Connect on Today. Sideloaded APKs work as they are. Before
publishing on Google Play, declare every `READ_*` health permission listed in
`apps/mobile/app.json` in Play Console → App content → Health apps, with a link to the privacy
policy and a reason for each. Approval takes up to a
week. The app needs Android 8.0 (API 26) or newer, which Health Connect requires.

Every build sets `versionCode` to the workflow run number, so a newer APK installs over
an older one (as long as both are signed with the same key).

## Before a release: E2E and performance

`.github/workflows/e2e-android.yml` builds an offline-demo APK, boots a low-end emulator
(Android 10, 2 cores, 2 GB RAM) and runs the Maestro flows in `apps/mobile/.maestro`
(onboarding, first workout, logging food, every tab). Then `apps/mobile/scripts/perf-check.sh`
writes cold start, jank, memory and APK size to the job summary, with a warning when a budget
is missed. It runs nightly, on every `v*` tag, and from Actions → _Run workflow_. Locally:
install the APK on a phone or emulator and run `maestro test apps/mobile/.maestro`.

## Repository secrets (Settings → Secrets and variables → Actions)

All are optional. The build works with none of them.

| Secret                          | Effect when missing                                    |
| ------------------------------- | ------------------------------------------------------ |
| `EXPO_PUBLIC_SUPABASE_URL`      | App runs in offline demo mode (local profile, no sync) |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Same as above. Both must be set to turn the backend on |
| `EXPO_PUBLIC_SENTRY_DSN`        | Crash reporting is off (no Sentry events are sent)     |
| `EXPO_PUBLIC_POSTHOG_KEY`       | No product analytics (retention events stay on the phone) |
| `EXPO_PUBLIC_POSTHOG_HOST`      | Defaults to `https://us.i.posthog.com`; set `https://eu.i.posthog.com` for EU |
| `ANDROID_KEYSTORE_BASE64`       | APK is signed with the debug key                       |
| `ANDROID_KEYSTORE_PASSWORD`     | Needed with the keystore                               |
| `ANDROID_KEY_ALIAS`             | Needed with the keystore                               |
| `ANDROID_KEY_PASSWORD`          | Needed with the keystore                               |

The Supabase URL and anon key are public by design: Row Level Security protects the data.
Never put the service-role key in the app or in these secrets.

## Crash reporting (Sentry)

Make a free [Sentry](https://sentry.io) project (platform _React Native_), copy its DSN from
Project settings → Client Keys, and save it as the `EXPO_PUBLIC_SENTRY_DSN` secret. Release
builds then send crashes and unexpected errors (`reportError`) to Sentry. Every event is scrubbed
on the phone first (`apps/mobile/src/lib/crash-event-scrubber.ts`): no user record, request
bodies, URLs, console lines, screenshots or view tree, so health data never leaves the device.
A screen that throws while drawing shows a retry screen (`CrashScreen`) instead of a blank app.

## Making a release keystore

The debug key is fine for testing, but Android only installs an update over an existing app
when both are signed with the same key, and the Play Store needs a private one. Create it
once and keep a backup somewhere safe (a password manager): if it is lost, existing
installs cannot be updated.

```sh
keytool -genkeypair -v -storetype PKCS12 \
  -keystore fitness-release.keystore -alias fitness \
  -keyalg RSA -keysize 4096 -validity 10000

# macOS / Linux
base64 -w0 fitness-release.keystore > keystore.b64   # macOS: base64 -i fitness-release.keystore
# Windows PowerShell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("fitness-release.keystore")) > keystore.b64
```

Paste the contents of `keystore.b64` into `ANDROID_KEYSTORE_BASE64`, and the passwords and
alias (`fitness` above) into the other three secrets. Do not commit the keystore.

Switching from the debug key to the release key changes the signature, so testers must
uninstall the debug-signed build once before installing the first release-signed one.

# Deploying the database

The workflow `.github/workflows/deploy-database.yml` applies new migrations in
`supabase/migrations` to the hosted Supabase project with `supabase db push`. It runs on every
push to `main` that changes a migration (after CI has tested them on a fresh database), and by
hand from Actions → _Deploy database_ → _Run workflow_.

It needs three repository secrets:

| Secret                  | Where to find it                                           |
| ----------------------- | ---------------------------------------------------------- |
| `SUPABASE_ACCESS_TOKEN` | supabase.com → Account → Access tokens → Generate new token |
| `SUPABASE_PROJECT_REF`  | Project settings → General → Reference ID                  |
| `SUPABASE_DB_PASSWORD`  | The database password (Project settings → Database)        |

The 3D body models are in `packages/body3d/models`. The deploy workflow uploads any version
missing from the public `body-models` bucket (for example `free-anatomy@2.json`); a published
version is never replaced.

## Sign-in emails

The app signs people in with a 6-digit code (or straight away as a guest with _Start now_).
The deploy workflow sets the sign-in emails to show that code, from
`supabase/templates/sign-in-code.html`. Supabase's built-in sender only delivers to the
project team's own addresses, so before anyone else can get a code, connect a free email
sender once:

1. Make a free [Brevo](https://www.brevo.com) account (300 emails a day).
2. Brevo → Senders, Domains & Dedicated IPs: add the address the emails come from and verify
   it. A domain you own (with its SPF and DKIM records) keeps the codes out of spam.
3. Brevo → Settings → SMTP & API → SMTP: generate an SMTP key. Note the _Login_ shown there.
4. Supabase → Authentication → Emails → SMTP Settings: turn on custom SMTP and enter the
   sender address and name, host `smtp-relay.brevo.com`, port `587`, the Brevo login as the
   username and the SMTP key as the password.
5. Supabase → Authentication → Rate Limits: raise _emails per hour_ to suit (30 by default once
   custom SMTP is on).
