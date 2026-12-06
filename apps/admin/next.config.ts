import type { NextConfig } from 'next';

/** '' at a domain root; '/fitness-app/admin' on GitHub Pages (set by the Pages workflow). */
const basePath = (process.env.ADMIN_BASE_PATH ?? '').replace(/\/+$/, '');

/**
 * Static export: the panel is a client-side app over Supabase, so it can be hosted on any
 * static host (Vercel, Netlify, GitHub Pages). All access control lives in Postgres RLS.
 */
const config: NextConfig = {
  output: 'export',
  basePath,
  reactStrictMode: true,
  trailingSlash: true,
  transpilePackages: ['@fitness/api', '@fitness/core', '@fitness/i18n', '@fitness/ui'],
  typedRoutes: true,
};

export default config;
