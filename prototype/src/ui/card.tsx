import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from './cn';

/** Surface card: 16dp corners, hairline in dark, soft shadow in light. */
export function Card({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('rounded-lg border border-line-soft bg-surface p-4 shadow-card', className)} {...rest}>
      {children}
    </div>
  );
}

/** Section heading with an optional action on the end side. */
export function SectionTitle({ title, action, className }: { title: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex min-h-12 items-center justify-between gap-3', className)}>
      <h2 className="text-lg text-ink">{title}</h2>
      {action}
    </div>
  );
}

/** Small "Pro" tag for paid features. */
export function ProTag() {
  return <span className="inline-flex h-5 items-center rounded-full bg-xp px-2 text-[11px] font-bold text-on-xp">PRO</span>;
}
