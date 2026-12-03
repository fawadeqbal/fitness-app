import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { useSession, useSignOut } from '@/features/auth';
import { Button, Icon } from '@/ui';

import { LocaleSwitch } from './locale-switch';
import { NAV, isCurrent } from './nav-items';
import styles from './shell.module.css';

/** The first letter of the email, for the avatar beside it (the email itself is the label). */
const initialOf = (email: string | null): string => (email?.charAt(0) ?? '?').toUpperCase();

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const session = useSession();
  const signOut = useSignOut();
  return (
    <>
      <div className={styles.brand}>
        <span className={styles.brandMark} aria-hidden>
          <Icon name="bolt" isFilled />
        </span>
        <span className={styles.brandText}>
          <span className={styles.brandName}>{t('brand.name')}</span>
          <span className={styles.brandArea}>{t('brand.area')}</span>
        </span>
      </div>
      <nav aria-label={t('nav.label')} className={styles.nav}>
        {NAV.map((group) => (
          <div key={group.group}>
            <p className={styles.groupLabel}>{t(`nav.${group.group}`)}</p>
            <ul className={styles.group}>
              {group.items.map((item) => {
                const isOn = isCurrent(item.href, pathname);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={styles.link}
                      aria-current={isOn ? 'page' : undefined}
                      onClick={() => onNavigate?.()}
                    >
                      <Icon name={item.icon} isFilled={isOn} />
                      {t(`nav.${item.label}`)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className={styles.footer}>
        {session.status === 'signed_in' ? (
          <div className={styles.who}>
            <span className={styles.avatar} aria-hidden>
              {initialOf(session.user.email)}
            </span>
            <p className={styles.whoText}>
              {t('nav.signedInAs')}
              <span className={styles.whoEmail}>{session.user.email}</span>
            </p>
          </div>
        ) : null}
        <LocaleSwitch />
        <Button variant="ghost" icon="logout" onClick={() => signOut.mutate(undefined)}>
          {t('nav.signOut')}
        </Button>
      </div>
    </>
  );
}
