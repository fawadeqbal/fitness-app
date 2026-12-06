// Country and city for a visit. The IP address is used here, in memory, and never stored.

export interface Place {
  countryCode: string | null;
  city: string | null;
}

export type GeoLookup = (ip: string, headers: Headers) => Promise<Place>;

const UNKNOWN: Place = { countryCode: null, city: null };
/** XX: unknown, T1: Tor (Cloudflare). */
const NOT_A_COUNTRY = new Set(['XX', 'T1', 'ZZ']);
const LOOKUP_TIMEOUT_MS = 1500;

const countryCode = (value: string | null | undefined): string | null => {
  const code = value?.trim().toUpperCase() ?? '';
  return /^[A-Z]{2}$/.test(code) && !NOT_A_COUNTRY.has(code) ? code : null;
};

const cityName = (value: string | null | undefined): string | null => {
  if (!value) return null;
  let city = value;
  try {
    city = decodeURIComponent(value);
  } catch {
    // keep as sent
  }
  city = city.replace(/[\u0000-\u001f]/g, '').trim();
  return city ? city.slice(0, 100) : null;
};

/** Geo headers some hosts and proxies add (Cloudflare, Vercel, CloudFront). */
export function placeFromHeaders(headers: Headers): Place {
  return {
    countryCode: countryCode(
      headers.get('cf-ipcountry') ??
        headers.get('x-vercel-ip-country') ??
        headers.get('cloudfront-viewer-country') ??
        headers.get('x-country-code'),
    ),
    city: cityName(headers.get('cf-ipcity') ?? headers.get('x-vercel-ip-city')),
  };
}

/**
 * Headers first; otherwise ipinfo.io. It answers a small number of lookups a day without a
 * token; IPINFO_TOKEN (free tier: 50,000 lookups a month) raises that. A slow, refused or failed
 * lookup records the visit without a place rather than losing it.
 */
export function createGeoLookup(ipinfoToken: string, fetchImpl: typeof fetch = fetch): GeoLookup {
  return async (ip, headers) => {
    const fromHeaders = placeFromHeaders(headers);
    if (fromHeaders.countryCode || !ip) return fromHeaders;
    const token = ipinfoToken ? `?token=${encodeURIComponent(ipinfoToken)}` : '';
    try {
      const response = await fetchImpl(`https://ipinfo.io/${encodeURIComponent(ip)}/json${token}`, {
        signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
      });
      if (!response.ok) return UNKNOWN;
      const body = (await response.json()) as { country?: string; city?: string; bogon?: boolean };
      if (body.bogon) return UNKNOWN;
      return { countryCode: countryCode(body.country), city: cityName(body.city) };
    } catch {
      return UNKNOWN;
    }
  };
}

/** The caller's address as the platform's proxy reports it (first hop). */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || headers.get('x-real-ip')?.trim() || '';
}
