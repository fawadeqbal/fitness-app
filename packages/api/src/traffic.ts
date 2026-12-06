import { z } from 'zod';

const count = z.number().int().nonnegative();
const isoDate = z.iso.date();
/** Two-letter country code, or '' when the visit could not be placed. */
const countryCode = z.string().regex(/^([A-Z]{2})?$/);

export const TRAFFIC_SOURCES = ['direct', 'search', 'social', 'referral', 'campaign'] as const;
export type TrafficSource = (typeof TRAFFIC_SOURCES)[number];
export const TRAFFIC_DEVICES = ['mobile', 'tablet', 'desktop'] as const;
export type TrafficDevice = (typeof TRAFFIC_DEVICES)[number];
export const TRAFFIC_SYSTEMS = ['android', 'ios', 'windows', 'mac', 'linux', 'other'] as const;
export type TrafficSystem = (typeof TRAFFIC_SYSTEMS)[number];

/**
 * `admin_traffic(as_of, days)` result: anonymous marketing-site traffic (ADR-007). "Visitors"
 * are unique visitors per day, summed over the range; sign-ups come from new profiles.
 */
export const adminTrafficSchema = z.object({
  totals: z.object({
    views: count,
    visitors: count,
    downloads: count,
    downloaders: count,
    signups: count,
  }),
  daily: z.array(
    z.object({ day: isoDate, views: count, visitors: count, downloads: count, signups: count }),
  ),
  countries: z.array(z.object({ code: countryCode, visitors: count, downloads: count })),
  cities: z.array(z.object({ city: z.string(), code: countryCode, visitors: count })),
  sources: z.array(
    z.object({ source: z.enum(TRAFFIC_SOURCES), visitors: count, downloads: count }),
  ),
  referrers: z.array(z.object({ host: z.string(), visitors: count })),
  campaigns: z.array(
    z.object({
      campaign: z.string(),
      source: z.string(),
      medium: z.string(),
      visitors: count,
      downloads: count,
    }),
  ),
  devices: z.array(z.object({ device: z.enum(TRAFFIC_DEVICES), visitors: count })),
  systems: z.array(z.object({ os: z.enum(TRAFFIC_SYSTEMS), visitors: count })),
  languages: z.array(z.object({ locale: z.enum(['en', 'ur']), visitors: count, signups: count })),
  pages: z.array(z.object({ path: z.string(), views: count })),
});
export type AdminTraffic = z.infer<typeof adminTrafficSchema>;
