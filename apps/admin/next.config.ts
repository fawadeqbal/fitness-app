import type { NextConfig } from 'next';

/**
 * Static export: the panel is a client-side app over Supabase, so it can be hosted on any
 * static host (Vercel, Netlify, GitHub Pages). All access control lives in Postgres RLS.
 */
const config: NextConfig = {
  output: 'export',
  reactStrictMode: true,
  trailingSlash: true,
  transpilePackages: ['@fitness/api', '@fitness/core', '@fitness/i18n', '@fitness/ui'],
  typedRoutes: true,
};

export default config;
