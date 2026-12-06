import { parseSiteSettingsRow, SITE_SETTINGS_COLUMNS, toSiteSettingsUpdate } from '@fitness/api';
import type { SiteSettings } from '@fitness/core';

import type { AdminSupabaseClient } from '@/lib/supabase';
import { toAppError } from '@/lib/supabase-errors';

/** The one `site_settings` row: what the public website's Download buttons point at. */
export interface SiteSettingsRepository {
  get(): Promise<SiteSettings>;
  update(settings: SiteSettings): Promise<SiteSettings>;
}

export function createSupabaseSiteSettingsRepository(
  client: AdminSupabaseClient,
): SiteSettingsRepository {
  return {
    async get() {
      const { data, error } = await client
        .from('site_settings')
        .select(SITE_SETTINGS_COLUMNS)
        .single();
      if (error) throw toAppError(error);
      return parseSiteSettingsRow(data);
    },
    async update(settings) {
      const { data, error } = await client
        .from('site_settings')
        .update(toSiteSettingsUpdate(settings))
        .eq('id', true)
        .select(SITE_SETTINGS_COLUMNS)
        .single();
      if (error) throw toAppError(error);
      return parseSiteSettingsRow(data);
    },
  };
}
