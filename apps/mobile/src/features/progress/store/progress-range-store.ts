import { create } from 'zustand';

/** The period every Progress chart answers for. Same values as core's `HistoryRange`. */
export type ProgressRange = 'week' | 'month' | 'quarter';

export const PROGRESS_RANGES: readonly ProgressRange[] = ['week', 'month', 'quarter'];

interface ProgressRangeState {
  range: ProgressRange;
  setRange: (range: ProgressRange) => void;
}

/** UI state only: the range picked at the top of Progress, kept between tabs. */
export const useProgressRangeStore = create<ProgressRangeState>((set) => ({
  range: 'week',
  setRange: (range) => set({ range }),
}));

/** The picked range and its setter, for sections on Progress (such as Health history). */
export const useProgressRange = (): readonly [ProgressRange, (range: ProgressRange) => void] => {
  const range = useProgressRangeStore((state) => state.range);
  const setRange = useProgressRangeStore((state) => state.setRange);
  return [range, setRange] as const;
};
