import type { ExerciseEntry } from '@fitness/core';

export const PUBLISH_FILTERS = ['all', 'published', 'draft'] as const;
export type PublishFilter = (typeof PUBLISH_FILTERS)[number];

/** Search matches the id or either language's name, case-insensitively. */
export function filterExercises(
  entries: readonly ExerciseEntry[],
  search: string,
  filter: PublishFilter,
): ExerciseEntry[] {
  const needle = search.trim().toLowerCase();
  return entries.filter((entry) => {
    if (filter === 'published' && !entry.isPublished) return false;
    if (filter === 'draft' && entry.isPublished) return false;
    if (!needle) return true;
    return [entry.id, entry.name.en, entry.name.ur].some((text) =>
      text.toLowerCase().includes(needle),
    );
  });
}
