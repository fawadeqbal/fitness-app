import { LogOut, Zap } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { useSession, useSignOut } from '@/features/auth';
import { Button } from '@/ui';

import { LocaleSwitch } from './locale-switch';
import { NAV, isCurrent } from './nav-items';
import styles from './shell.module.css';

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const session = useSession();
  const signOut = useSignOut();
  return (
    <>
      <div className={styles.brand}>
        <span className={styles.brandMark} aria-hidden>
          <Zap size={18} />
        </span>
        {t('brand.name')} <span className={styles.brandArea}>{t('brand.area')}</span>
      </div>
      <nav aria-label={t('nav.label')} className={styles.nav}>
        {NAV.map((group) => (
          <div key={group.group}>
            <p className={styles.groupLabel}>{t(`nav.${group.group}`)}</p>
            <ul className={styles.group}>
              {group.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={styles.link}
                    aria-current={isCurrent(item.href, pathname) ? 'page' : undefined}
                    onClick={() => onNavigate?.()}
                  >
                    <item.icon size={20} aria-hidden />
                    {t(`nav.${item.label}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className={styles.footer}>
        {session.status === 'signed_in' ? (
          <p className={styles.who}>
            {t('nav.signedInAs')}
            <span className={styles.whoEmail}>{session.user.email}</span>
          </p>
        ) : null}
        <LocaleSwitch />
        <Button variant="ghost" icon={LogOut} onClick={() => signOut.mutate(undefined)}>
          {t('nav.signOut')}
        </Button>
      </div>
    </>
  );
}
