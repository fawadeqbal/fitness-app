import { Zap } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './sign-in.module.css';

/** Full-page card used by sign-in, setup and access screens. */
export function CenteredCard({
  title,
  body,
  children,
}: {
  title: string;
  body?: string | undefined;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <span className={styles.brand}>
          <Zap size={20} aria-hidden />
          {t('brand.name')} · {t('brand.area')}
        </span>
        <h1 className={styles.title}>{title}</h1>
        {body ? <p className={styles.body}>{body}</p> : null}
        {children}
      </div>
    </main>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className={styles.error}>
      {children}
    </p>
  );
}
