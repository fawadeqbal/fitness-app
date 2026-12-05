import type { ExerciseFilter } from '@fitness/core';
import { create } from 'zustand';

export type BrowseBy = 'category' | 'muscle' | 'pattern' | 'kit';

/** UI state only: the library's filters, kept between tabs. */
interface LibraryFilterState {
  browseBy: BrowseBy;
  filter: ExerciseFilter;
  /** The Train tab opens on the body map and common moves; the rest are under "More exercises". */
  isShowingAll: boolean;
  setBrowseBy: (browseBy: BrowseBy) => void;
  setShowingAll: (isShowingAll: boolean) => void;
  /** Merges into the filter; `undefined` removes a facet. */
  patch: (changes: ExerciseFilter) => void;
  /** Clears every facet but the place, which is where the person trains. */
  clear: () => void;
}

export const useLibraryFilterStore = create<LibraryFilterState>((set) => ({
  browseBy: 'category',
  filter: {},
  isShowingAll: false,
  setShowingAll: (isShowingAll) => set({ isShowingAll }),
  setBrowseBy: (browseBy) => set({ browseBy }),
  patch: (changes) => set((state) => ({ filter: { ...state.filter, ...changes } })),
  clear: () => set((state) => ({ filter: { place: state.filter.place } })),
}));

/** Browsing shows the cards; any facet besides the place shows results instead. */
export const isBrowsing = ({
  muscle,
  category,
  pattern,
  kit,
  level,
  query = '',
}: ExerciseFilter): boolean =>
  query.trim() === '' &&
  [muscle, category, pattern, kit, level].every((facet) => facet === undefined);
