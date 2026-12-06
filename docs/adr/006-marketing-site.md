# ADR-006: Marketing website and the admin-set download link

- **Status:** Proposed (accepted when this PR merges)
- **Date:** 2026-12-06
- **Related:** [ADR-004](004-admin-panel.md) · [Releasing](../RELEASING.md) · [Design tokens](../DESIGN_TOKENS.md)

## Context

The Android app ships as an APK from GitHub Releases, not the Play Store, so the public website is where people get it. The link changes with every release and must be changeable without a redeploy. The site also has to rank in search in English and Urdu.

## Decision

1. **A separate Next.js app, `apps/site`, statically exported.** `apps/web` stays reserved for the consumer web app (ADR-004) and `apps/admin` for staff. Every page is plain HTML on any static host: English at `/`, Urdu at `/ur/`, and `/download/` (plus `/ur/download/`).
2. **One root layout per language** (route groups `(en)` and `(ur)`), so the HTML already carries `lang` and `dir="rtl"`. Copy lives in `packages/i18n/src/site` and is read at build time; no i18n runtime ships.
3. **The download link is data.** A one-row `site_settings` table holds the link, the button text (English and Urdu) and the line under the button. Anyone may read it (it is public by nature); only admins may change it (RLS with `is_admin()`, column grants, https only, audited). The admin panel's "Marketing site" screen edits it with a preview.
4. **Every Download button and QR code points to `/download/`.** That page reads the row in the browser and starts the download, falling back to `NEXT_PUBLIC_DOWNLOAD_FALLBACK_URL` if no link is set or the backend cannot be reached. Old links, printed QR codes and shared URLs keep working when the APK changes.
5. **SEO in the HTML:** title and description per language, canonical, `hreflang` (en, ur, x-default), Open Graph and Twitter cards with a 1200 × 630 image, schema.org `Organization`, `WebSite`, `MobileApplication` and `FAQPage` (from the same copy as the visible FAQ), `sitemap.xml` and `robots.txt`. The download page is `noindex, follow`.
6. **Same tokens, web kit.** The site reads `packages/ui` tokens as CSS variables (`packages/ui/src/tokens/css-variables.ts`, now shared with the admin panel), with a small kit in `apps/site/src/ui` and CSS Modules. Light and dark follow the system; a visitor's own choice is stored and applied before first paint. Sizes are fluid (container units clamped in rem) so the layout works from phones to wide screens and follows font scaling.
7. **Fast first paint.** The 3D clips are animated WebP rendered from the app's own 3D player; the HTML carries a still frame and the clip takes over once the page is interactive (never with Reduce Motion). Fonts are self-hosted. The Supabase SDK is not used (one REST GET), the row validator loads on demand, and the QR code is drawn at build time as SVG.

## Consequences

- `NEXT_PUBLIC_SITE_URL` is required for production builds (the build fails without it) because canonical links, the sitemap and the QR code need the real address.
- Changing the link takes effect on the next visit; buttons show the admin's text after a short fetch and the built-in text before it.
- Brand assets in `apps/site/public/brand` are the current lockups. Replace them there when the final logo is ready.
