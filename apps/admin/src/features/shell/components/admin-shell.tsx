'use client';

import { Menu } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Drawer, IconButton } from '@/ui';

import styles from './shell.module.css';
import { Sidebar } from './sidebar';

/** Sidebar + top bar. Desktop first; under 1024px the sidebar opens as a drawer. */
export function AdminShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [isMenuOpen, setMenuOpen] = useState(false);
  return (
    <div className={styles.layout}>
      <a href="#admin-main" className={styles.skip}>
        {t('nav.skipToContent')}
      </a>
      <aside className={styles.sidebar}>
        <Sidebar />
      </aside>
      <Drawer isOpen={isMenuOpen} title={t('nav.label')} onClose={() => setMenuOpen(false)}>
        <div className={styles.mobileSidebar}>
          <Sidebar onNavigate={() => setMenuOpen(false)} />
        </div>
      </Drawer>
      <div className={styles.main}>
        <header className={styles.topbar}>
          <span className={styles.menuButton}>
            <IconButton icon={Menu} label={t('nav.openMenu')} onClick={() => setMenuOpen(true)} />
          </span>
        </header>
        <main id="admin-main" className={styles.content} tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
