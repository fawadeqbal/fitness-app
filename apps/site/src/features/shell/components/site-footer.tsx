import { siteCopy, type Locale } from '@fitness/i18n';

import { fill } from '@/lib/text';
import { otherLocale, pagePath } from '@/lib/routes';
import { Wrap } from '@/ui';

import { BrandLogo } from './brand-logo';
import { SECTION_IDS } from './site-header';
import styles from './shell.module.css';

export function SiteFooter({ locale, year }: { locale: Locale; year: number }) {
  const copy = siteCopy[locale];
  const home = pagePath(locale, 'home');
  const other = otherLocale(locale);
  const groups = [
    {
      title: copy.footer.product,
      links: [
        { href: `${home}#${SECTION_IDS.features}`, label: copy.footer.features },
        { href: `${home}#${SECTION_IDS.moves}`, label: copy.footer.moves },
        { href: `${home}#${SECTION_IDS.how}`, label: copy.footer.how },
        { href: pagePath(locale, 'download'), label: copy.footer.download },
      ],
    },
    {
      title: copy.footer.help,
      links: [
        { href: `${home}#${SECTION_IDS.faq}`, label: copy.footer.faq },
        { href: `${home}#get`, label: copy.footer.install },
      ],
    },
  ];

  return (
    <footer className={styles.footer}>
      <Wrap>
        <div className={styles.footerGrid}>
          <div className={styles.footerAbout}>
            <BrandLogo label={copy.meta.appName} isSmall />
            <p>{copy.footer.about}</p>
          </div>
          {groups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <p className={styles.footerTitle}>{group.title}</p>
              <ul className={styles.footerList}>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className={styles.footerBottom}>
          <p>{fill(copy.footer.copyright, { year })}</p>
          <a href={pagePath(other, 'home')} hrefLang={other} lang={other}>
            {copy.language[other]}
          </a>
        </div>
      </Wrap>
    </footer>
  );
}
