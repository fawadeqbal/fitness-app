import type { SiteSettings } from '@fitness/core';

import type { SiteConfig } from '@/lib/config';

/** Reads the public `site_settings` row (anyone may read it; only admins change it). */
export interface SiteSettingsRepository {
  get(): Promise<SiteSettings>;
}

type Fetch = typeof fetch;

/**
 * One GET to Supabase's REST endpoint with the anon key. Plain fetch keeps the Supabase SDK
 * (and its weight) off a marketing page that reads a single row.
 */
export function createRestSiteSettingsRepository(
  backend: NonNullable<SiteConfig['backend']>,
  fetchImpl: Fetch = (...args) => fetch(...args),
): SiteSettingsRepository {
  return {
    async get() {
      // The row schema (Zod) loads on demand, after the page is interactive.
      const { parseSiteSettingsRow, SITE_SETTINGS_COLUMNS } =
        await import('@fitness/api/src/site-settings');
      const query = new URLSearchParams({ select: SITE_SETTINGS_COLUMNS.replace(/\s/g, '') });
      const response = await fetchImpl(`${backend.url}/rest/v1/site_settings?${query}`, {
        headers: {
          apikey: backend.anonKey,
          authorization: `Bearer ${backend.anonKey}`,
          // One object instead of an array (PostgREST).
          accept: 'application/vnd.pgrst.object+json',
        },
      });
      if (!response.ok) throw new Error(`site_settings: HTTP ${response.status}`);
      return parseSiteSettingsRow(await response.json());
    },
  };
}
