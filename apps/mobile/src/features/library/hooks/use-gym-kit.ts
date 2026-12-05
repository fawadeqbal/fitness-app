import type { KitItem } from '@fitness/core';

import { useTrainingProfile } from '@/features/plan';

/** What the person's gym has, from their profile; null until they say (every move shows). */
export function useGymKit(): readonly KitItem[] | null {
  const profile = useTrainingProfile();
  return profile.data?.gymKit ?? null;
}
