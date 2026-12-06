# Pulse Peak website (`apps/site`)

The public marketing site: English at `/`, Urdu at `/ur/`, and `/download/`, which sends people to the APK link set in the admin panel. Static export, so it runs on any static host. Background: [ADR-006](../../docs/adr/006-marketing-site.md).

## Run it

```sh
cp apps/site/.env.example apps/site/.env.local   # then fill in the values
pnpm --filter @fitness/site dev                   # http://localhost:3002
pnpm --filter @fitness/site build                 # static files in apps/site/out
```

| Variable                            | What it does                                                                                 |
| ----------------------------------- | -------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`              | The site's address. Required for a production build (canonical links, sitemap, QR code).     |
| `NEXT_PUBLIC_SUPABASE_URL`          | Same project as the app. Without it the site uses the fallback link and counts no visits.    |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`     | Public anon key. Never the service-role key.                                                 |
| `NEXT_PUBLIC_DOWNLOAD_FALLBACK_URL` | Used when the admin panel has no link set or the backend is unreachable. Must be `https://`. |

## Change the download link

Admin panel → **Website → Marketing site**. Paste the APK link (for example the asset URL from the latest GitHub Release), adjust the button text in English and Urdu, add a note such as the version and size, and save. The site uses it on the next visit; there is nothing to redeploy.

## Count visits (Website traffic in the admin panel)

The site counts page views and downloads through the `track` Edge Function, without cookies and without storing IP addresses ([ADR-007](../../docs/adr/007-site-traffic-analytics.md)). Deploy it once per Supabase project:

```sh
supabase secrets set TRACK_SALT_SECRET="$(openssl rand -hex 32)"
supabase secrets set TRACK_ALLOWED_ORIGINS="https://<domain>,https://www.<domain>"
supabase secrets set IPINFO_TOKEN=<token>      # optional: country and city when the host adds no geo headers
supabase functions deploy track --no-verify-jwt
```

Numbers then appear in the admin panel under **Insights → Website traffic**. Add `?utm_source=…&utm_medium=…&utm_campaign=…` to links you share (Instagram bio, WhatsApp, ads) to see each campaign separately.

## Before going live

- Set `NEXT_PUBLIC_SITE_URL` to the real domain and submit `https://<domain>/sitemap.xml` in Google Search Console.
- Sign releases with your own keystore (see [Releasing](../../docs/RELEASING.md)); the FAQ promises it.
- Check the FAQ answers on price and the iPhone version in `packages/i18n/src/site`.
- Replace `public/brand/*` and `public/og.png` if the logo changes.

## Where things are

- `src/app`: thin routes. `(en)` and `(ur)` are separate root layouts so each page has the right `lang` and `dir`.
- `src/features`: `landing` (sections), `download` (link, button, `/download/` screen), `shell` (header, menu, footer), `theme`, `tracking` (anonymous visit counter).
- `src/ui`: the site's small kit over the shared tokens. `src/lib`: config, routes, SEO.
- `public/media/3d`: animated WebP clips rendered from the app's 3D player, each with a `-still` frame.
