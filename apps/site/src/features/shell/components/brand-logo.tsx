import { withBase } from '@/lib/routes';

import styles from './shell.module.css';

/**
 * The lockup in both colourways; CSS shows the one for the current theme. `loading="lazy"`
 * keeps the hidden one from downloading.
 */
export function BrandLogo({ label, isSmall = false }: { label: string; isSmall?: boolean }) {
  const size = isSmall ? styles.logoSmall : styles.logo;
  return (
    <>
      <img
        className={`${size} ${styles.logoOnLight}`}
        src={withBase('/brand/logo-on-light.svg')}
        alt={label}
        width={700}
        height={220}
        loading="lazy"
      />
      <img
        className={`${size} ${styles.logoOnDark}`}
        src={withBase('/brand/logo-on-dark.svg')}
        alt={label}
        width={700}
        height={220}
        loading="lazy"
      />
    </>
  );
}
