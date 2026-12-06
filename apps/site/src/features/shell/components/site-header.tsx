'use client';

import { siteCopy, type Locale } from '@fitness/i18n';
import { useId, useState, type ReactNode } from 'react';

import { ThemeToggle } from '@/features/theme';
import { pagePath } from '@/lib/routes';
import { Icon, Wrap } from '@/ui';

import { BrandLogo } from './brand-logo';
import styles from './shell.module.css';

export const SECTION_IDS = { features: 'life', moves: 'moves', how: 'how', faq: 'faq' } as const;

/**
 * Logo, section links, theme switch and Download. Below 900px the links fold into a menu.
 * The Download buttons arrive as slots so this client component stays small.
 */
export function SiteHeader({
  locale,
  download,
  menuDownload,
}: {
  locale: Locale;
  download: ReactNode;
  menuDownload: ReactNode;
}) {
  const copy = siteCopy[locale];
  const [isOpen, setOpen] = useState(false);
  const menuId = useId();
  const home = pagePath(locale, 'home');
  const links = [
    { id: SECTION_IDS.features, label: copy.nav.features },
    { id: SECTION_IDS.moves, label: copy.nav.moves },
    { id: SECTION_IDS.how, label: copy.nav.how },
    { id: SECTION_IDS.faq, label: copy.nav.faq },
  ];

  return (
    <header className={styles.header}>
      <Wrap>
        <div className={styles.bar}>
          <a href={home} className={styles.logoLink} aria-label={copy.nav.home}>
            <BrandLogo label={copy.meta.appName} />
          </a>
          <div className={styles.actions}>
            <nav aria-label={copy.nav.main} className={styles.links}>
              {links.map((link) => (
                <a key={link.id} href={`${home}#${link.id}`}>
                  {link.label}
                </a>
              ))}
            </nav>
            <ThemeToggle label={copy.theme.dark} />
            <span className={styles.wideOnly}>{download}</span>
            <button
              type="button"
              className={styles.burger}
              aria-expanded={isOpen}
              aria-controls={menuId}
              aria-label={isOpen ? copy.nav.closeMenu : copy.nav.openMenu}
              onClick={() => setOpen((open) => !open)}
            >
              <Icon name={isOpen ? 'close' : 'menu'} size="lg" />
            </button>
          </div>
        </div>
        <nav id={menuId} aria-label={copy.nav.menu} className={styles.menu} hidden={!isOpen}>
          {links.map((link) => (
            <a
              key={link.id}
              href={`${home}#${link.id}`}
              className={styles.menuLink}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          ))}
          {menuDownload}
        </nav>
      </Wrap>
    </header>
  );
}
