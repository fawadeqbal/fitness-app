import { SUPPORTED_LOCALES, type Locale } from '@fitness/i18n';
import { useTranslation } from 'react-i18next';

import { SelectField } from '@/ui';

import { useLocaleStore } from '../store/locale-store';

const LABEL_KEY = { en: 'common.english', ur: 'common.urdu' } as const satisfies Record<
  Locale,
  string
>;

export function LocaleSwitch() {
  const { t, i18n } = useTranslation();
  const setLocale = useLocaleStore((state) => state.setLocale);
  return (
    <SelectField
      label={t('users.language')}
      value={i18n.language}
      onChange={(event) => setLocale(event.target.value === 'ur' ? 'ur' : 'en')}
      options={SUPPORTED_LOCALES.map((locale) => ({ value: locale, label: t(LABEL_KEY[locale]) }))}
    />
  );
}
