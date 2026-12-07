import { SUPPORTED_LOCALES, type Locale } from '@fitness/i18n';
import {
  APPEARANCES,
  BottomSheet,
  ChoiceTile,
  ListGroup,
  ListRow,
  SectionHeader,
  Stack,
  Text,
  type Appearance,
  type IconName,
} from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { saveAppearance, savedAppearance } from '@/lib/appearance-preference';
import { saveLocale } from '@/lib/locale-preference';

const APPEARANCE_ICON: Readonly<Record<Appearance, IconName>> = {
  system: 'phone',
  light: 'lightMode',
  dark: 'darkMode',
};

type OpenSheet = 'language' | 'appearance' | null;

/** App: language and appearance, each a row that opens a sheet of choices that apply at once. */
export function AppSection() {
  const { t, i18n } = useTranslation();
  const [openSheet, setOpenSheet] = useState<OpenSheet>(null);
  const [appearance, setAppearance] = useState<Appearance>(savedAppearance);
  const locale = i18n.language as Locale;
  const close = () => setOpenSheet(null);
  const pickLanguage = (next: Locale) => {
    saveLocale(next);
    void i18n.changeLanguage(next);
  };
  const pickAppearance = (next: Appearance) => {
    saveAppearance(next);
    setAppearance(next);
  };
  return (
    <Stack gap="xs">
      <SectionHeader title={t('you.app')} />
      <ListGroup>
        <ListRow
          isFlat
          icon="language"
          iconBadge="drink"
          title={t('you.language')}
          value={t(`you.languages.${locale}`)}
          onPress={() => setOpenSheet('language')}
        />
        <ListRow
          isFlat
          icon="appearance"
          iconBadge="drink"
          title={t('you.appearance')}
          value={t(`you.appearances.${appearance}`)}
          onPress={() => setOpenSheet('appearance')}
        />
      </ListGroup>
      <BottomSheet
        isOpen={openSheet === 'language'}
        title={t('you.language')}
        closeLabel={t('common.close')}
        onClose={close}
      >
        <Stack gap="sm" accessibilityRole="radiogroup">
          {SUPPORTED_LOCALES.map((option) => (
            <ChoiceTile
              key={option}
              layout="row"
              icon="language"
              title={t(`you.languages.${option}`)}
              subtitle={t(`you.languageNames.${option}`)}
              isSelected={locale === option}
              onPress={() => pickLanguage(option)}
            />
          ))}
          <Text variant="footnote" tone="tertiary">
            {t('you.languageNote')}
          </Text>
        </Stack>
      </BottomSheet>
      <BottomSheet
        isOpen={openSheet === 'appearance'}
        title={t('you.appearance')}
        closeLabel={t('common.close')}
        onClose={close}
      >
        <Stack gap="sm" accessibilityRole="radiogroup">
          {APPEARANCES.map((option) => (
            <ChoiceTile
              key={option}
              layout="row"
              icon={APPEARANCE_ICON[option]}
              title={t(`you.appearances.${option}`)}
              subtitle={t(`you.appearanceNotes.${option}`)}
              isSelected={appearance === option}
              onPress={() => pickAppearance(option)}
            />
          ))}
        </Stack>
      </BottomSheet>
    </Stack>
  );
}
