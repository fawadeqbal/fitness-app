import { CircleAlert, Inbox, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from './button';
import styles from './kit.module.css';

const SKELETON_ROWS = 4;

export function LoadingState({ label }: { label?: string }) {
  const { t } = useTranslation();
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={styles.panelBody}>
      <span className={styles.srOnly}>{label ?? t('common.loading')}</span>
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <div key={index} className={styles.skeleton} aria-hidden />
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  note,
  action,
  icon: Icon = Inbox,
}: {
  title: string;
  note?: string;
  action?: ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <div className={styles.state}>
      <span className={styles.stateIcon}>
        <Icon size={24} aria-hidden />
      </span>
      <p className={styles.stateTitle}>{title}</p>
      {note ? <p className={styles.muted}>{note}</p> : null}
      {action}
    </div>
  );
}

/** Every error state offers a way forward (rulebook: error with retry). */
export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <div role="alert" className={styles.state}>
      <span className={styles.stateIcon}>
        <CircleAlert size={24} aria-hidden />
      </span>
      <p className={styles.stateTitle}>{t('common.errorTitle')}</p>
      <p className={styles.muted}>{message}</p>
      <Button onClick={onRetry}>{t('common.retry')}</Button>
    </div>
  );
}
