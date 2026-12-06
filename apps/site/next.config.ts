import type { NextConfig } from 'next';

/** The path part of NEXT_PUBLIC_SITE_URL: '' at a domain root, '/fitness-app' on GitHub Pages. */
function basePathOf(siteUrl: string | undefined): string {
  if (!siteUrl) return '';
  try {
    return new URL(siteUrl).pathname.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

/**
 * Static export: every page is plain HTML (good for search engines and any static host).
 * The only runtime data is the public download link and the visit counter, both from the
 * browser to Supabase with the anon key (ADR-007).
 */
const config: NextConfig = {
  output: 'export',
  basePath: basePathOf(process.env.NEXT_PUBLIC_SITE_URL),
  reactStrictMode: true,
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ['@fitness/core', '@fitness/i18n', '@fitness/ui'],
  typedRoutes: true,
};

export default config;
