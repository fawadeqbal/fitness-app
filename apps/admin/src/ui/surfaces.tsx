import type { ReactNode } from 'react';

import { Icon, type IconName } from './icon';
import styles from './kit.module.css';

export type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';
const TONE_CLASS: Record<Tone, string | undefined> = {
  neutral: styles.neutral,
  brand: styles.brand,
  success: styles.success,
  warning: styles.warning,
  danger: styles.dangerTone,
  info: styles.info,
};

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
  icon,
  tone = 'brand',
}: {
  label: string;
  value: string;
  icon: IconName;
  /** Tints the icon tile; the label always says what the number is. */
  tone?: Tone;
}) {
  return (
    <div className={styles.stat}>
      <div className={styles.statTop}>
        <p className={styles.statLabel}>{label}</p>
        <span className={`${styles.statIcon} ${TONE_CLASS[tone] ?? ''}`}>
          <Icon name={icon} />
        </span>
      </div>
      <p className={styles.statValue}>{value}</p>
    </div>
  );
}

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
