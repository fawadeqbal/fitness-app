import type { PlannedEntry } from '@fitness/core';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

/** The name people gave an entry, or its default ("My workout", "Run"). */
export function useEntryName() {
  const { t } = useTranslation();
  return useCallback(
    (entry: PlannedEntry) =>
      entry.name ??
      (entry.kind === 'workout'
        ? t('planner.editor.namePlaceholder')
        : t(`planner.activities.${entry.activity}`)),
    [t],
  );
}
