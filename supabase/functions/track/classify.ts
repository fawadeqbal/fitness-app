// Pure helpers: turn a browser's user agent and referrer into the coarse buckets we store.
// Nothing here keeps the raw values.

export type Source = 'direct' | 'search' | 'social' | 'referral' | 'campaign';
export type Device = 'mobile' | 'tablet' | 'desktop';
export type Os = 'android' | 'ios' | 'windows' | 'mac' | 'linux' | 'other';

const BOT =
  /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|headless|lighthouse|pagespeed|curl|wget|python-requests|httpclient|monitor/i;

const SEARCH = [
  /(^|\.)google\./,
  /(^|\.)bing\.com$/,
  /(^|\.)duckduckgo\.com$/,
  /(^|\.)yahoo\./,
  /(^|\.)yandex\./,
  /(^|\.)baidu\.com$/,
  /(^|\.)ecosia\.org$/,
  /(^|\.)search\.brave\.com$/,
];
const SOCIAL = [
  /(^|\.)facebook\.com$/,
  /(^|\.)fb\.me$/,
  /(^|\.)instagram\.com$/,
  /^t\.co$/,
  /(^|\.)twitter\.com$/,
  /(^|\.)x\.com$/,
  /(^|\.)linkedin\.com$/,
  /^lnkd\.in$/,
  /(^|\.)youtube\.com$/,
  /^youtu\.be$/,
  /(^|\.)tiktok\.com$/,
  /(^|\.)reddit\.com$/,
  /(^|\.)pinterest\./,
  /(^|\.)whatsapp\.com$/,
  /^wa\.me$/,
  /^t\.me$/,
  /(^|\.)telegram\.org$/,
  /(^|\.)snapchat\.com$/,
  /(^|\.)threads\.net$/,
];

export const isBot = (userAgent: string): boolean => userAgent === '' || BOT.test(userAgent);

/** The referrer's host name, lower case, without `www.`; null for none or our own site. */
export function referrerHost(referrer: string, ownHost: string | null): string | null {
  if (!referrer) return null;
  try {
    const url = new URL(referrer);
    // Websites only; app referrers (android-app://…) count as direct.
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    const own = ownHost?.toLowerCase().replace(/^www\./, '') ?? null;
    return host && host !== own ? host.slice(0, 253) : null;
  } catch {
    return null;
  }
}

export function classifySource(host: string | null, hasCampaign: boolean): Source {
  if (hasCampaign) return 'campaign';
  if (!host) return 'direct';
  if (SEARCH.some((pattern) => pattern.test(host))) return 'search';
  if (SOCIAL.some((pattern) => pattern.test(host))) return 'social';
  return 'referral';
}

export function classifyDevice(userAgent: string): Device {
  if (/ipad|tablet|kindle|silk|playbook/i.test(userAgent)) return 'tablet';
  if (/android/i.test(userAgent) && !/mobile/i.test(userAgent)) return 'tablet';
  if (/mobi|iphone|ipod|android/i.test(userAgent)) return 'mobile';
  return 'desktop';
}

export function classifyOs(userAgent: string): Os {
  if (/android/i.test(userAgent)) return 'android';
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'ios';
  if (/windows/i.test(userAgent)) return 'windows';
  if (/macintosh|mac os x/i.test(userAgent)) return 'mac';
  if (/linux|cros/i.test(userAgent)) return 'linux';
  return 'other';
}
