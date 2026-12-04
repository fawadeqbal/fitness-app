# Releasing the Android app

The workflow `.github/workflows/android-release.yml` builds a release APK with a local
Gradle build (`expo prebuild` + `./gradlew assembleRelease`), so no EAS account is needed.

## How to cut a release

- **From a tag:** `git tag v0.1.0 && git push origin v0.1.0`. The APK is attached to the
  GitHub Release named after the tag.
- **By hand:** Actions → _Android release_ → _Run workflow_. The release is tagged
  `v<app.json version>-build.<run number>` and marked as a pre-release by default.
- **Pull requests** that change the workflow build the APK and upload it as a workflow
  artifact only, so the build is checked before it merges.

Every build sets `versionCode` to the workflow run number, so a newer APK installs over
an older one (as long as both are signed with the same key).

## Repository secrets (Settings → Secrets and variables → Actions)

All are optional. The build works with none of them.

| Secret                          | Effect when missing                                    |
| ------------------------------- | ------------------------------------------------------ |
| `EXPO_PUBLIC_SUPABASE_URL`      | App runs in offline demo mode (local profile, no sync) |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Same as above. Both must be set to turn the backend on |
| `ANDROID_KEYSTORE_BASE64`       | APK is signed with the debug key                       |
| `ANDROID_KEYSTORE_PASSWORD`     | Needed with the keystore                               |
| `ANDROID_KEY_ALIAS`             | Needed with the keystore                               |
| `ANDROID_KEY_PASSWORD`          | Needed with the keystore                               |

The Supabase URL and anon key are public by design: Row Level Security protects the data.
Never put the service-role key in the app or in these secrets.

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

The 3D body model is not in the repository (9 MB). Upload it once to the public
`body-models` bucket as `free-anatomy@1.json` (Storage → body-models → Upload).
