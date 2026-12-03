import { useQuery } from '@tanstack/react-query';

import { useRepositories } from '@/providers/repositories';

export const libraryKeys = {
  all: ['library'] as const,
  list: () => [...libraryKeys.all, 'list'] as const,
  byId: (exerciseId: string) => [...libraryKeys.all, 'by-id', exerciseId] as const,
};

export function useExercises() {
  const { exercises } = useRepositories();
  return useQuery({
    queryKey: libraryKeys.list(),
    queryFn: () => exercises.list(),
    networkMode: 'always',
  });
}

export function useExercise(exerciseId: string) {
  const { exercises } = useRepositories();
  return useQuery({
    queryKey: libraryKeys.byId(exerciseId),
    queryFn: () => exercises.getById(exerciseId),
    networkMode: 'always',
  });
}
