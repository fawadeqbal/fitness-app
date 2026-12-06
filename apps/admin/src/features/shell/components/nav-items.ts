import type { Route } from 'next';

import type { IconName } from '@/ui';

export type NavLabel =
  'overview' | 'analytics' | 'traffic' | 'users' | 'exercises' | 'challenges' | 'site';
export type NavGroup = 'insights' | 'people' | 'content' | 'website';

export interface NavItem {
  href: Route;
  label: NavLabel;
  icon: IconName;
}

export const NAV: ReadonlyArray<{ group: NavGroup; items: readonly NavItem[] }> = [
  {
    group: 'insights',
    items: [
      { href: '/', label: 'overview', icon: 'dashboard' },
      { href: '/analytics/', label: 'analytics', icon: 'progress' },
      { href: '/traffic/', label: 'traffic', icon: 'trendingUp' },
    ],
  },
  { group: 'people', items: [{ href: '/users/', label: 'users', icon: 'group' }] },
  {
    group: 'content',
    items: [
      { href: '/exercises/', label: 'exercises', icon: 'train' },
      { href: '/challenges/', label: 'challenges', icon: 'trophy' },
    ],
  },
  { group: 'website', items: [{ href: '/site/', label: 'site', icon: 'link' }] },
];

/** `/users/` is current for `/users/` and anything under it; `/` only for itself. */
export const isCurrent = (href: string, pathname: string): boolean =>
  href === '/' ? pathname === '/' : pathname.startsWith(href);
