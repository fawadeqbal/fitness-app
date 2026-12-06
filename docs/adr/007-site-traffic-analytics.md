# ADR-007: Privacy-first traffic analytics for the marketing site

- **Status:** Proposed (accepted when this PR merges)
- **Date:** 2026-12-06
- **Related:** [ADR-006](006-marketing-site.md) · [ADR-004](004-admin-panel.md)

## Context

The team needs to know who visits the marketing site, where they come from (country, city, search, social, campaign links), how many download the APK and how many sign up in the app. The site has no signed-in visitors, ships to Pakistan and the Gulf first, and the rulebook forbids logging personal data. Third-party analytics would add a cookie banner, a script on every page and data we cannot delete on request.

## Decision

1. **First-party and cookieless.** The site sends one small POST per page view (and one when `/download/` starts the APK) to a public Edge Function, `track` (`verify_jwt = false`). The body is the page path, its language, the referring site's origin and any `utm_source`, `utm_medium`, `utm_campaign`. No cookies, ids, screen sizes or fingerprints. It is sent as `text/plain` with `keepalive`, so there is no CORS preflight and it survives leaving the page.
2. **The IP address is never stored.** The function uses it in memory for two things only: the country and city (from the host's geo headers, else ipinfo.io: a few lookups a day without a token, more with `IPINFO_TOKEN`), and a daily visitor hash `SHA-256(daily salt + IP + user agent)`. The salt is an HMAC of the UTC date with `TRACK_SALT_SECRET`, so it changes every day and is never written anywhere. A hash only means "the same browser today": it cannot be reversed, joined to a person or followed across days.
3. **Coarse buckets only.** `site_visits` stores kind, path, language, the hash, a source bucket (direct, search, social, referral, campaign), the referring host, UTM values, country code, city, device (phone, tablet, computer) and OS family. Raw user agents and referrer paths are dropped. Bots and link previews are ignored.
4. **Locked down.** RLS is on with no policies; `anon` and `authenticated` have no table rights. Only the service role can call `record_site_visit`, which also drops a visitor's events past 120 an hour. Admins read aggregates through `admin_traffic(as_of, days)` (security definer, `assert_admin()`), never rows. `TRACK_ALLOWED_ORIGINS` limits which sites may send events.
5. **One admin page.** Insights → Website traffic: visitors, page views, downloads and app sign-ups for 7, 30 or 90 days; the funnel visitor → downloaded → signed up; visitors by day; countries, cities, sources, referring sites, campaign links, devices, systems, languages and top pages. Every chart has a data table.

## Consequences

- "Visitors" are unique per day and summed over the period, so one person visiting on three days counts three times. That is the honest limit of a daily salt; it is said in the page's wording ("visitors"), not hidden.
- Sign-ups come from new app profiles. Linking a sign-up to the visit that led to it would need an id that follows the person, so the funnel compares totals, and sign-ups are split by app language rather than by country. Sign-ups by country would need the app to record a coarse country at sign-up (a later, opt-in change).
- City accuracy depends on the IP database: good for countries, approximate for cities, empty behind some VPNs.
- Old rows can be deleted at any time without breaking anything; a retention job (for example 13 months) can come later.
