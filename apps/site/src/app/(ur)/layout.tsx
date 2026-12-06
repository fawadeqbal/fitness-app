import '@/styles/fonts';
import '@/styles/globals.css';

import type { ReactNode } from 'react';

import { siteViewport } from '@/lib/seo';
import { SiteDocument } from '@/providers/site-document';

export const viewport = siteViewport;

/** Root layout for the Urdu pages. */
export default function UrduLayout({ children }: { children: ReactNode }) {
  return <SiteDocument locale="ur">{children}</SiteDocument>;
}
