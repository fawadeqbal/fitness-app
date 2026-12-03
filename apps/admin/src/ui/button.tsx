import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { cx } from './cx';
import { Icon, type IconName } from './icon';
import styles from './kit.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'style'> {
  variant?: ButtonVariant;
  icon?: IconName;
  children: ReactNode;
}

/** Pill button, 48px tall. One `primary` per screen (rulebook). */
export function Button({
  variant = 'secondary',
  icon,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={cx(styles.button, styles[variant])} {...rest}>
      {icon ? <Icon name={icon} /> : null}
      {children}
    </button>
  );
}

interface IconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'className' | 'style' | 'children'
> {
  icon: IconName;
  /** Required: an icon-only control needs an accessible name. */
  label: string;
}

export function IconButton({ icon, label, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button type={type} className={styles.iconButton} aria-label={label} title={label} {...rest}>
      <Icon name={icon} size="lg" />
    </button>
  );
}
