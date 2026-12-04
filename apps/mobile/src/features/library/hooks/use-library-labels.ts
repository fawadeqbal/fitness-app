import type { LibraryExercise, Locale } from '@fitness/core';
import { useTranslation } from 'react-i18next';

/** Shared wording for exercises: their kit, level and the row subtitle. */
export function useLibraryLabels() {
  const { t, i18n } = useTranslation();
  const locale: Locale = i18n.language === 'ur' ? 'ur' : 'en';
  const kitLabel = (exercise: LibraryExercise) =>
    exercise.kit.length === 0
      ? t('library.noKit')
      : exercise.kit.map((item) => t(`library.terms.kit.${item}`)).join(t('library.kitJoin'));
  const levelLabel = (exercise: LibraryExercise) => t(`library.levels.${exercise.level}`);
  return {
    locale,
    kitLabel,
    levelLabel,
    rowMeta: (exercise: LibraryExercise, isHelper = false) =>
      t(isHelper ? 'library.rowMetaHelper' : 'library.rowMeta', {
        kit: kitLabel(exercise),
        level: levelLabel(exercise),
      }),
  };
}
