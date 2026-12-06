import type { NextConfig } from 'next';

/**
 * Static export: every page is plain HTML (good for search engines and any static host).
 * The only runtime data is the public download link and the visit counter, both from the
 * browser to Supabase with the anon key (ADR-007).
 */
const config: NextConfig = {
  output: 'export',
  reactStrictMode: true,
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ['@fitness/core', '@fitness/i18n', '@fitness/ui'],
  typedRoutes: true,
};

export default config;
