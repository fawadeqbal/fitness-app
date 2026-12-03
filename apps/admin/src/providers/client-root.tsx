'use client';

import type { ReactNode } from 'react';

import { AdminShell } from '@/features/shell';

import { AppProviders } from './app-providers';

/** Everything below the server layout runs in the browser (static export, client data). */
export function ClientRoot({ children }: { children: ReactNode }) {
  return (
    <AppProviders>
      <AdminShell>{children}</AdminShell>
    </AppProviders>
  );
}
