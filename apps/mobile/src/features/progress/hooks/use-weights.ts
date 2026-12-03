import { useSyncNow } from '@/features/workout-player';
import { useCollectionQuery, useCollectionRemove, useCollectionSave } from '@/lib/collection-hooks';
import { useRepositories } from '@/providers/repositories';

export const progressKeys = {
  all: ['progress'] as const,
  weights: () => [...progressKeys.all, 'weights'] as const,
};

export function useWeights() {
  const { weights } = useRepositories();
  return useCollectionQuery(progressKeys.weights(), weights);
}

export function useSaveWeight() {
  const { weights } = useRepositories();
  return useCollectionSave(progressKeys.weights(), weights, useSyncNow());
}

export function useRemoveWeight() {
  const { weights } = useRepositories();
  return useCollectionRemove(progressKeys.weights(), weights, useSyncNow());
}
