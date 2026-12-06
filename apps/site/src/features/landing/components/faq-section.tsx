import { siteCopy, type Locale } from '@fitness/i18n';

import { Section, SectionHead } from '@/ui';

import styles from './sections.module.css';

/** Native disclosure widgets: keyboard and screen reader support for free, no script. */
export function FaqSection({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale].faq;
  const items = [
    [copy.freeQ, copy.freeA],
    [copy.installQ, copy.installA],
    [copy.safeQ, copy.safeA],
    [copy.gymQ, copy.gymA],
    [copy.urduQ, copy.urduA],
    [copy.dataQ, copy.dataA],
    [copy.iphoneQ, copy.iphoneA],
  ] as const;
  return (
    <Section id="faq" tone="alt" labelledBy="faq-title">
      <div className={styles.faq}>
        <SectionHead eyebrow={copy.eyebrow} title={copy.title} titleId="faq-title" />
        <div className={styles.faqList}>
          {items.map(([question, answer], index) => (
            <details key={question} className={styles.faqItem} open={index === 0}>
              <summary className={styles.faqQuestion}>{question}</summary>
              <p className={styles.faqAnswer}>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
