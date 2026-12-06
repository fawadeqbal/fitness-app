import { isValidDownloadUrl } from '@fitness/core';

/**
 * Public build-time config. Everything here ships to the browser: the anon key is public by
 * design (Row Level Security protects the data). See .env.example.
 */
export interface SiteConfig {
  /** Where the site is served, no trailing slash. Canonical links, sitemap, QR code. */
  siteUrl: string;
  /** The path part of `siteUrl` ('' at a domain root, '/fitness-app' on GitHub Pages). */
  basePath: string;
  /** Null when the backend is not configured: the site uses the fallback link, counts nothing. */
  backend: { url: string; anonKey: string } | null;
  /** Used when the admin panel has no link set, or the backend cannot be reached. */
  fallbackDownloadUrl: string;
}

const DEV_SITE_URL = 'http://localhost:3002';

/** An absolute http(s) URL without its trailing slash, or null. */
function baseUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.href.replace(/\/+$/, '')
      : null;
  } catch {
    return null;
  }
}

export type SiteEnv = Readonly<Record<string, string | undefined>>;

export function readSiteConfig(
  env: SiteEnv = {
    // Next inlines NEXT_PUBLIC_* only when written out in full like this.
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_DOWNLOAD_FALLBACK_URL: process.env.NEXT_PUBLIC_DOWNLOAD_FALLBACK_URL,
  },
): SiteConfig {
  // Parsed by hand (no Zod) to keep the validator out of the page's first JavaScript.
  const siteUrl = baseUrl(env.NEXT_PUBLIC_SITE_URL);
  if (!siteUrl && env.NODE_ENV === 'production') {
    throw new Error(
      'Set NEXT_PUBLIC_SITE_URL (see apps/site/.env.example) before a production build.',
    );
  }
  const backendUrl = baseUrl(env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';
  const fallback = env.NEXT_PUBLIC_DOWNLOAD_FALLBACK_URL?.trim() ?? '';
  const url = siteUrl ?? DEV_SITE_URL;
  return {
    siteUrl: url,
    basePath: new URL(url).pathname.replace(/\/+$/, ''),
    backend: backendUrl && anonKey ? { url: backendUrl, anonKey } : null,
    fallbackDownloadUrl: isValidDownloadUrl(fallback) ? fallback : '',
  };
}

/** Read once per bundle. */
export const siteConfig: SiteConfig = readSiteConfig();
