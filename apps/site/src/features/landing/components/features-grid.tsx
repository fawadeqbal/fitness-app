import { siteCopy, type Locale } from '@fitness/i18n';

import { BodyText, Card, CardTitle, Icon, Section, SectionHead, type IconName } from '@/ui';

import styles from './sections.module.css';

export function FeaturesGrid({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale].all;
  const items: ReadonlyArray<{ icon: IconName; title: string; body: string }> = [
    { icon: 'mail', title: copy.signInTitle, body: copy.signInBody },
    { icon: 'rings', title: copy.ringsTitle, body: copy.ringsBody },
    { icon: 'body', title: copy.mapTitle, body: copy.mapBody },
    { icon: 'timer', title: copy.playerTitle, body: copy.playerBody },
    { icon: 'calendar', title: copy.plannerTitle, body: copy.plannerBody },
    { icon: 'plus', title: copy.logTitle, body: copy.logBody },
    { icon: 'chart', title: copy.chartsTitle, body: copy.chartsBody },
    { icon: 'chat', title: copy.coachTitle, body: copy.coachBody },
  ];
  return (
    <Section labelledBy="all-title">
      <SectionHead eyebrow={copy.eyebrow} title={copy.title} titleId="all-title" />
      <ul className={styles.grid4}>
        {items.map((item) => (
          <Card key={item.title} as="li">
            <span className={styles.featureIcon} aria-hidden="true">
              <Icon name={item.icon} size="lg" />
            </span>
            <CardTitle>{item.title}</CardTitle>
            <BodyText>{item.body}</BodyText>
          </Card>
        ))}
      </ul>
    </Section>
  );
}
