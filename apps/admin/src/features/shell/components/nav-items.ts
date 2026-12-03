import { Dumbbell, LayoutDashboard, Trophy, Users, type LucideIcon } from 'lucide-react';
import type { Route } from 'next';

export type NavLabel = 'overview' | 'users' | 'exercises' | 'challenges';
export type NavGroup = 'insights' | 'people' | 'content';

export interface NavItem {
  href: Route;
  label: NavLabel;
  icon: LucideIcon;
}

export const NAV: ReadonlyArray<{ group: NavGroup; items: readonly NavItem[] }> = [
  { group: 'insights', items: [{ href: '/', label: 'overview', icon: LayoutDashboard }] },
  { group: 'people', items: [{ href: '/users/', label: 'users', icon: Users }] },
  {
    group: 'content',
    items: [
      { href: '/exercises/', label: 'exercises', icon: Dumbbell },
      { href: '/challenges/', label: 'challenges', icon: Trophy },
    ],
  },
];

/** `/users/` is current for `/users/` and anything under it; `/` only for itself. */
export const isCurrent = (href: string, pathname: string): boolean =>
  href === '/' ? pathname === '/' : pathname.startsWith(href);
