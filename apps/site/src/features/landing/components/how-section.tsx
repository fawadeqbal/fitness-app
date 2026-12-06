import { siteCopy, type Locale } from '@fitness/i18n';

import { BodyText, Card, CardTitle, Section, SectionHead } from '@/ui';

import styles from './sections.module.css';

export function HowSection({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale].how;
  const steps = [
    { title: copy.oneTitle, body: copy.oneBody },
    { title: copy.twoTitle, body: copy.twoBody },
    { title: copy.threeTitle, body: copy.threeBody },
  ];
  return (
    <Section id="how" labelledBy="how-title">
      <SectionHead eyebrow={copy.eyebrow} title={copy.title} titleId="how-title" />
      <ol className={styles.grid3}>
        {steps.map((step, index) => (
          <Card key={step.title} as="li">
            <span className={styles.stepNumber} aria-hidden="true">
              {index + 1}
            </span>
            <CardTitle>{step.title}</CardTitle>
            <BodyText>{step.body}</BodyText>
          </Card>
        ))}
      </ol>
    </Section>
  );
}
