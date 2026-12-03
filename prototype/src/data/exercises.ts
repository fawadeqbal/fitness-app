import type { MuscleId } from './muscles';

export type Equipment = 'None' | 'Dumbbells' | 'Gym' | 'Bands';
export type Level = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Exercise {
  id: string;
  name: string;
  primary: MuscleId[];
  secondary: MuscleId[];
  equipment: Equipment;
  level: Level;
  steps: string[];
  tip: string;
  /** 3D demo asset status, shown in the admin library. */
  asset: 'Ready' | 'In production' | 'Missing';
  published: boolean;
}

export const EXERCISES: Exercise[] = [
  { id: 'goblet-squat', name: 'Goblet squat', primary: ['quads', 'glutes'], secondary: ['abs', 'hamstrings'], equipment: 'Dumbbells', level: 'Beginner', steps: ['Hold one dumbbell at your chest, feet shoulder-width apart.', 'Sit back and down until your thighs are level with the floor.', 'Drive through your whole foot to stand tall.'], tip: 'Keep your knees in line with your toes.', asset: 'Ready', published: true },
  { id: 'bodyweight-squat', name: 'Bodyweight squat', primary: ['quads', 'glutes'], secondary: ['hamstrings'], equipment: 'None', level: 'Beginner', steps: ['Stand with feet shoulder-width apart, arms forward.', 'Push your hips back and bend your knees.', 'Stand up and squeeze your glutes at the top.'], tip: 'Breathe in on the way down, out on the way up.', asset: 'Ready', published: true },
  { id: 'push-up', name: 'Push-up', primary: ['chest'], secondary: ['triceps', 'shoulders', 'abs'], equipment: 'None', level: 'Beginner', steps: ['Hands under your shoulders, body in a straight line.', 'Lower your chest to just above the floor.', 'Press back up without letting your hips sag.'], tip: 'Too hard? Put your knees down or hands on a bench.', asset: 'Ready', published: true },
  { id: 'db-bench', name: 'Dumbbell bench press', primary: ['chest'], secondary: ['triceps', 'shoulders'], equipment: 'Dumbbells', level: 'Intermediate', steps: ['Lie on a bench with a dumbbell in each hand.', 'Lower them to the sides of your chest.', 'Press up until your arms are straight.'], tip: 'Keep your shoulder blades pinched together.', asset: 'Ready', published: true },
  { id: 'db-row', name: 'One-arm dumbbell row', primary: ['lats'], secondary: ['biceps', 'traps'], equipment: 'Dumbbells', level: 'Beginner', steps: ['One hand and knee on a bench, back flat.', 'Pull the dumbbell to your hip.', 'Lower it slowly until your arm is straight.'], tip: 'Lead with your elbow, not your hand.', asset: 'Ready', published: true },
  { id: 'glute-bridge', name: 'Glute bridge', primary: ['glutes'], secondary: ['hamstrings', 'lowerBack'], equipment: 'None', level: 'Beginner', steps: ['Lie on your back, knees bent, feet flat.', 'Lift your hips until your body is a straight line.', 'Pause, then lower with control.'], tip: 'Push through your heels.', asset: 'Ready', published: true },
  { id: 'rdl', name: 'Romanian deadlift', primary: ['hamstrings', 'glutes'], secondary: ['lowerBack', 'forearms'], equipment: 'Dumbbells', level: 'Intermediate', steps: ['Stand tall holding dumbbells in front of your thighs.', 'Hinge at the hips with a soft bend in the knees.', 'Stand up by squeezing your glutes.'], tip: 'Keep the weights close to your legs.', asset: 'In production', published: true },
  { id: 'plank', name: 'Plank', primary: ['abs'], secondary: ['shoulders', 'obliques'], equipment: 'None', level: 'Beginner', steps: ['Forearms on the floor, elbows under shoulders.', 'Lift your body into a straight line.', 'Hold and breathe steadily.'], tip: 'Squeeze your glutes to protect your lower back.', asset: 'Ready', published: true },
  { id: 'shoulder-press', name: 'Seated shoulder press', primary: ['shoulders'], secondary: ['triceps', 'traps'], equipment: 'Dumbbells', level: 'Beginner', steps: ['Sit tall with dumbbells at shoulder height.', 'Press up until your arms are straight.', 'Lower slowly back to your shoulders.'], tip: 'Do not arch your lower back.', asset: 'Ready', published: true },
  { id: 'bicep-curl', name: 'Bicep curl', primary: ['biceps'], secondary: ['forearms'], equipment: 'Dumbbells', level: 'Beginner', steps: ['Stand with dumbbells at your sides, palms forward.', 'Curl the weights up to your shoulders.', 'Lower them slowly.'], tip: 'Keep your elbows by your sides.', asset: 'Ready', published: true },
  { id: 'tricep-dip', name: 'Bench dip', primary: ['triceps'], secondary: ['chest', 'shoulders'], equipment: 'None', level: 'Beginner', steps: ['Hands on a bench behind you, legs out.', 'Bend your elbows to lower your body.', 'Press back up.'], tip: 'Keep your back close to the bench.', asset: 'In production', published: true },
  { id: 'lat-pulldown', name: 'Lat pulldown', primary: ['lats'], secondary: ['biceps', 'traps'], equipment: 'Gym', level: 'Beginner', steps: ['Grip the bar wider than your shoulders.', 'Pull it to your upper chest.', 'Let it rise slowly.'], tip: 'Lean back slightly and keep your chest up.', asset: 'Ready', published: true },
  { id: 'calf-raise', name: 'Standing calf raise', primary: ['calves'], secondary: [], equipment: 'None', level: 'Beginner', steps: ['Stand on the edge of a step.', 'Rise onto your toes.', 'Lower your heels below the step.'], tip: 'Pause at the top for a second.', asset: 'Missing', published: false },
  { id: 'russian-twist', name: 'Russian twist', primary: ['obliques'], secondary: ['abs'], equipment: 'None', level: 'Intermediate', steps: ['Sit with knees bent, lean back slightly.', 'Rotate your torso side to side.', 'Keep your chest lifted.'], tip: 'Move from your ribs, not your arms.', asset: 'Missing', published: false },
  { id: 'band-pull-apart', name: 'Band pull-apart', primary: ['traps'], secondary: ['shoulders'], equipment: 'Bands', level: 'Beginner', steps: ['Hold a band at shoulder height.', 'Pull it apart until it touches your chest.', 'Return slowly.'], tip: 'Squeeze your shoulder blades together.', asset: 'In production', published: true },
  { id: 'superman', name: 'Superman hold', primary: ['lowerBack'], secondary: ['glutes'], equipment: 'None', level: 'Beginner', steps: ['Lie face down, arms forward.', 'Lift arms, chest and legs off the floor.', 'Hold, then lower.'], tip: 'Look at the floor to keep your neck long.', asset: 'Ready', published: true },
  { id: 'farmer-carry', name: "Farmer's carry", primary: ['forearms'], secondary: ['traps', 'abs'], equipment: 'Dumbbells', level: 'Beginner', steps: ['Pick up heavy dumbbells.', 'Walk tall for 30 to 40 metres.', 'Set them down with a flat back.'], tip: 'Short, quick steps.', asset: 'Missing', published: false },
];

export const exercisesFor = (m: MuscleId) => EXERCISES.filter((e) => e.primary.includes(m) || e.secondary.includes(m)).sort((a, b) => Number(b.primary.includes(m)) - Number(a.primary.includes(m)));

export const exerciseById = (id: string): Exercise => {
  const found = EXERCISES.find((e) => e.id === id);
  if (!found) throw new Error(`Unknown exercise ${id}`);
  return found;
};

/** Today's planned workout: week 2, day 3 of Beginner Full Body. */
export const TODAY_WORKOUT = {
  name: 'Full body B',
  program: 'Beginner Full Body',
  minutes: 28,
  items: [
    { exerciseId: 'goblet-squat', sets: 3, reps: 10, weightKg: 12 },
    { exerciseId: 'push-up', sets: 3, reps: 8, weightKg: 0 },
    { exerciseId: 'db-row', sets: 3, reps: 10, weightKg: 10 },
    { exerciseId: 'glute-bridge', sets: 2, reps: 12, weightKg: 0 },
    { exerciseId: 'plank', sets: 2, reps: 30, weightKg: 0 },
  ],
};

export const PROGRAMS = [
  { id: 'beginner-full-body', name: 'Beginner Full Body', weeks: 4, perWeek: 3, minutes: 30, level: 'Beginner', isPro: false, tone: 'move' as const, icon: 'fitness_center', members: 4820 },
  { id: 'home-fat-burn', name: 'Home Fat Burn', weeks: 6, perWeek: 4, minutes: 20, level: 'Beginner', isPro: false, tone: 'eat' as const, icon: 'local_fire_department', members: 3115 },
  { id: '5k-runner', name: '5K Runner', weeks: 8, perWeek: 3, minutes: 35, level: 'Beginner', isPro: true, tone: 'drink' as const, icon: 'directions_run', members: 1902 },
  { id: 'ppl', name: 'Push / Pull / Legs', weeks: 8, perWeek: 6, minutes: 55, level: 'Intermediate', isPro: true, tone: 'brand' as const, icon: 'exercise', members: 1288 },
  { id: 'ramadan-strong', name: 'Ramadan Strong', weeks: 4, perWeek: 3, minutes: 25, level: 'Beginner', isPro: true, tone: 'xp' as const, icon: 'dark_mode', members: 640 },
];
