import type { Equipment, ExerciseLevel, MuscleId } from '@fitness/core';
import { create } from 'zustand';

/** UI state only: the library's current filters, kept while moving between tabs. */
interface LibraryFilterState {
  muscle: MuscleId | undefined;
  equipment: Equipment | undefined;
  level: ExerciseLevel | undefined;
  query: string;
  setMuscle: (muscle: MuscleId | undefined) => void;
  setEquipment: (equipment: Equipment | undefined) => void;
  setLevel: (level: ExerciseLevel | undefined) => void;
  setQuery: (query: string) => void;
  clear: () => void;
}

const EMPTY = { muscle: undefined, equipment: undefined, level: undefined, query: '' };

export const useLibraryFilterStore = create<LibraryFilterState>((set) => ({
  ...EMPTY,
  setMuscle: (muscle) => set({ muscle }),
  setEquipment: (equipment) => set({ equipment }),
  setLevel: (level) => set({ level }),
  setQuery: (query) => set({ query }),
  clear: () => set(EMPTY),
}));
