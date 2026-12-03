import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import styles from './kit.module.css';

/** Title row of every admin screen: title, one-line description, actions. */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className={styles.pageHeader}>
      <div>
        <h1 className={styles.pageTitle}>{title}</h1>
        {description ? <p className={styles.muted}>{description}</p> : null}
      </div>
      {actions}
    </header>
  );
}

export function Panel({
  title,
  action,
  children,
  isFlush = false,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  isFlush?: boolean;
}) {
  return (
    <section className={styles.panel} aria-label={title}>
      {title ? (
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>{title}</h2>
          {action}
        </div>
      ) : null}
      <div className={isFlush ? undefined : styles.panelBody}>{children}</div>
    </section>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className={styles.statGrid}>{children}</div>;
}

export function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
}) {
  return (
    <div className={styles.stat}>
      <p className={styles.statLabel}>
        <Icon size={16} aria-hidden /> {label}
      </p>
      <p className={styles.statValue}>{value}</p>
    </div>
  );
}

export type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';
const TONE_CLASS: Record<Tone, string | undefined> = {
  neutral: styles.neutral,
  brand: styles.brand,
  success: styles.success,
  warning: styles.warning,
  danger: styles.dangerTone,
  info: styles.info,
};

/** Status label. Tone is never the only signal: the text always says the status. */
export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`${styles.badge} ${TONE_CLASS[tone] ?? ''}`}>{children}</span>;
}

export function Muted({ children }: { children: ReactNode }) {
  return <p className={styles.muted}>{children}</p>;
}

/** Vertical rhythm between the sections of a screen. */
export function Stack({ children }: { children: ReactNode }) {
  return <div className={styles.stack}>{children}</div>;
}

export function VisuallyHidden({ children }: { children: ReactNode }) {
  return <span className={styles.srOnly}>{children}</span>;
}
