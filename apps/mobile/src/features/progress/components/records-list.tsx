import type { BestSet, LocalizedText, Locale } from '@fitness/core';
import { Card, ListGroup, ListRow, Section, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

const SHOWN = 5;

interface RecordsListProps {
  records: readonly BestSet[];
  nameOf: (exerciseId: string) => LocalizedText | undefined;
  /** Opens the exercise with its history, records and chart. */
  onOpen: (exerciseId: string) => void;
}

export function RecordsList({ records, nameOf, onOpen }: RecordsListProps) {
  const { t, i18n } = useTranslation();
  const locale: Locale = i18n.language === 'ur' ? 'ur' : 'en';
  const describe = (record: BestSet) => {
    if (record.kind === 'timed') return t('progress.records.seconds', { value: record.value });
    if (record.weightKg === null) return t('progress.records.reps', { value: record.value });
    return t('progress.records.repsWeight', {
      weight: record.weightKg.toLocaleString(i18n.language),
      unit: t('units.kg'),
      value: record.value,
    });
  };
  return (
    <Section title={t('progress.records.title')}>
      {records.length === 0 ? (
        <Card>
          <Text variant="callout" tone="tertiary">
            {t('progress.records.empty')}
          </Text>
        </Card>
      ) : (
        <ListGroup>
          {records.slice(0, SHOWN).map((record) => (
            <ListRow
              key={record.exerciseId}
              isFlat
              icon="trophy"
              iconTone="xp"
              isIconFilled
              title={nameOf(record.exerciseId)?.[locale] ?? record.exerciseId}
              subtitle={new Date(record.achievedAt).toLocaleDateString(i18n.language, {
                day: 'numeric',
                month: 'short',
              })}
              value={describe(record)}
              onPress={() => onOpen(record.exerciseId)}
              accessibilityHint={t('strength.history.open')}
            />
          ))}
        </ListGroup>
      )}
    </Section>
  );
}
