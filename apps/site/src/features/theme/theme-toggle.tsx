'use client';

import { Icon } from '@/ui';

import { chooseTheme, readTheme, useTheme } from './theme-store';
import styles from './theme.module.css';

/** Light/dark switch. Both icons are in the HTML; CSS shows the right one before React runs. */
export function ThemeToggle({ label }: { label: string }) {
  const theme = useTheme();
  return (
    <button
      type="button"
      className={styles.toggle}
      aria-label={label}
      aria-pressed={theme === null ? undefined : theme === 'dark'}
      onClick={() => chooseTheme(readTheme() === 'dark' ? 'light' : 'dark')}
    >
      <span className={styles.moon}>
        <Icon name="moon" size="lg" />
      </span>
      <span className={styles.sun}>
        <Icon name="sun" size="lg" />
      </span>
    </button>
  );
}
