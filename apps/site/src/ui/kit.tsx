import type { AnchorHTMLAttributes, ReactNode } from 'react';

import { cx } from './cx';
import styles from './kit.module.css';

export type ButtonTone = 'primary' | 'secondary' | 'onSpotlight';

const TONE_CLASS: Record<ButtonTone, string | undefined> = {
  primary: styles.primary,
  secondary: styles.secondary,
  onSpotlight: styles.onSpotlight,
};

interface ButtonLinkProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'className' | 'style'
> {
  href: string;
  tone?: ButtonTone;
  isCompact?: boolean;
  isWide?: boolean;
  children: ReactNode;
}

/** A link that looks like a button (pill, at least 48px). One primary per view. */
export function ButtonLink({
  tone = 'primary',
  isCompact = false,
  isWide = false,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <a
      className={cx(
        styles.button,
        TONE_CLASS[tone],
        isCompact && styles.compact,
        isWide && styles.wide,
      )}
      {...rest}
    >
      {children}
    </a>
  );
}

export type BandTone = 'base' | 'alt' | 'spotlight';
const BAND_CLASS: Record<BandTone, string | undefined> = {
  base: styles.band,
  alt: styles.bandAlt,
  spotlight: styles.bandSpotlight,
};

/** A full-width band with the page column inside. */
export function Section({
  id,
  tone = 'base',
  label,
  labelledBy,
  children,
}: {
  id?: string;
  tone?: BandTone;
  label?: string;
  labelledBy?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={BAND_CLASS[tone]} aria-label={label} aria-labelledby={labelledBy}>
      <div className={cx(styles.wrap, styles.section)}>{children}</div>
    </section>
  );
}

/** Page column without the section rhythm (header, hero, footer). */
export function Wrap({ children }: { children: ReactNode }) {
  return <div className={styles.wrap}>{children}</div>;
}

export function SectionHead({
  eyebrow,
  title,
  titleId,
  lead,
  isHot = false,
}: {
  eyebrow: string;
  title: string;
  titleId?: string;
  lead?: string;
  isHot?: boolean;
}) {
  return (
    <div className={styles.head}>
      <p className={cx(styles.eyebrow, isHot && styles.eyebrowHot)}>{eyebrow}</p>
      <h2 id={titleId} className={styles.headline}>
        {title}
      </h2>
      {lead ? <p className={styles.lead}>{lead}</p> : null}
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className={styles.eyebrow}>{children}</p>;
}

export type ChipTone = 'neutral' | 'selected' | 'brand' | 'move' | 'eat' | 'quiet';
const CHIP_CLASS: Record<ChipTone, string | undefined> = {
  neutral: undefined,
  selected: styles.chipSelected,
  brand: styles.chipBrand,
  move: styles.chipMove,
  eat: styles.chipEat,
  quiet: styles.chipQuiet,
};

export function Chip({ tone = 'neutral', children }: { tone?: ChipTone; children: ReactNode }) {
  return <span className={cx(styles.chip, CHIP_CLASS[tone])}>{children}</span>;
}

/** A screenshot in a phone bezel. Width comes from the parent (`--phone-width`). */
export function PhoneFrame({ src, alt }: { src: string; alt: string }) {
  return (
    <div className={styles.phone}>
      <img src={src} alt={alt} width={585} height={1266} loading="lazy" decoding="async" />
    </div>
  );
}

type CardElement = 'div' | 'li' | 'article';

/** Rounded card; on an `alt` band it takes the other surface automatically. */
export function Card({
  as: Element = 'div',
  isCentered = false,
  children,
}: {
  as?: CardElement;
  isCentered?: boolean;
  children: ReactNode;
}) {
  return (
    <Element className={cx(styles.card, isCentered && styles.cardCentered)}>{children}</Element>
  );
}

export function CardTitle({ children }: { children: ReactNode }) {
  return <h3 className={styles.title}>{children}</h3>;
}

export function BodyText({ children }: { children: ReactNode }) {
  return <p className={styles.body}>{children}</p>;
}
