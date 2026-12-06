import { siteCopy, type Locale } from '@fitness/i18n';

import { withBase } from '@/lib/routes';
import { BodyText, Card, CardTitle, Chip, PhoneFrame, Section, SectionHead } from '@/ui';

import styles from './sections.module.css';

export function LifeSection({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale].life;
  const cards = [
    {
      title: copy.equipmentTitle,
      body: copy.equipmentBody,
      chips: (
        <>
          <Chip tone="selected">{copy.anywhere}</Chip>
          <Chip>{copy.home}</Chip>
          <Chip>{copy.gym}</Chip>
          <Chip>{copy.outdoors}</Chip>
        </>
      ),
      screen: 'equipment',
      alt: copy.equipmentAlt,
    },
    {
      title: copy.foodTitle,
      body: copy.foodBody,
      chips: <Chip tone="eat">{copy.foodChip}</Chip>,
      screen: 'food',
      alt: copy.foodAlt,
    },
    {
      title: copy.weekTitle,
      body: copy.weekBody,
      chips: <Chip tone="brand">{copy.weekChip}</Chip>,
      screen: 'week',
      alt: copy.weekAlt,
    },
  ];
  return (
    <Section id="life" labelledBy="life-title">
      <SectionHead eyebrow={copy.eyebrow} title={copy.title} titleId="life-title" />
      <div className={styles.shots}>
        {cards.map((card) => (
          <div key={card.screen} className={styles.shot}>
            <Card>
              <div className={styles.shotText}>
                <CardTitle>{card.title}</CardTitle>
                <BodyText>{card.body}</BodyText>
                <div className={styles.chips}>{card.chips}</div>
              </div>
              <div className={styles.shotPhone}>
                <PhoneFrame src={withBase(`/media/screens/${card.screen}.webp`)} alt={card.alt} />
              </div>
            </Card>
          </div>
        ))}
      </div>
    </Section>
  );
}
