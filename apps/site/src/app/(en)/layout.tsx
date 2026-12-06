import '@/styles/fonts';
import '@/styles/globals.css';

import type { ReactNode } from 'react';

import { siteViewport } from '@/lib/seo';
import { SiteDocument } from '@/providers/site-document';

export const viewport = siteViewport;

/** Root layout for the English pages. */
export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <SiteDocument locale="en">{children}</SiteDocument>;
}
