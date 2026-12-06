import type { SupabaseClient } from '@supabase/supabase-js';

import type { SiteVisit, TrackStore } from './handler.ts';

/**
 * Supabase-backed store. Uses the service-role client because `record_site_visit` is granted
 * to the service role only; the site never writes to the table directly.
 */
export function createSupabaseTrackStore(admin: SupabaseClient): TrackStore {
  return {
    async record(visit: SiteVisit) {
      const { data, error } = await admin.rpc('record_site_visit', {
        p_kind: visit.kind,
        p_path: visit.path,
        p_locale: visit.locale,
        p_visitor_hash: visit.visitorHash,
        p_source: visit.source,
        p_referrer_host: visit.referrerHost ?? '',
        p_utm_source: visit.utmSource ?? '',
        p_utm_medium: visit.utmMedium ?? '',
        p_utm_campaign: visit.utmCampaign ?? '',
        p_country_code: visit.countryCode ?? '',
        p_city: visit.city ?? '',
        p_device: visit.device,
        p_os: visit.os,
      });
      if (error) throw new Error(error.message);
      return data === true;
    },
  };
}
