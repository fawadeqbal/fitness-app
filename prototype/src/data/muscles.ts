export type MuscleId =
  | 'chest'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'traps'
  | 'lats'
  | 'lowerBack';

export const MUSCLES: Record<MuscleId, { name: string; side: 'front' | 'back' }> = {
  chest: { name: 'Chest', side: 'front' },
  shoulders: { name: 'Shoulders', side: 'front' },
  biceps: { name: 'Biceps', side: 'front' },
  triceps: { name: 'Triceps', side: 'back' },
  forearms: { name: 'Forearms', side: 'front' },
  abs: { name: 'Abs', side: 'front' },
  obliques: { name: 'Obliques', side: 'front' },
  quads: { name: 'Quads', side: 'front' },
  hamstrings: { name: 'Hamstrings', side: 'back' },
  glutes: { name: 'Glutes', side: 'back' },
  calves: { name: 'Calves', side: 'back' },
  traps: { name: 'Upper back', side: 'back' },
  lats: { name: 'Lats', side: 'back' },
  lowerBack: { name: 'Lower back', side: 'back' },
};

/** This week's training load per muscle, 0 (not yet) to 4 (max). */
export const WEEK_HEAT: Partial<Record<MuscleId, number>> = {
  chest: 3,
  shoulders: 2,
  triceps: 2,
  biceps: 1,
  quads: 4,
  glutes: 3,
  hamstrings: 1,
  abs: 2,
  lats: 1,
  calves: 0,
  obliques: 1,
};
