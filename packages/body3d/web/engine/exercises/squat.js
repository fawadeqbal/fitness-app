// Squat: knee- and hip-dominant lower-body pattern. Data only; words are in squat.en.js.

// Bottom position for a given torso lean (degrees from vertical). Load in front lets you
// stay more upright; a bar on the back needs more lean to stay over the midfoot.
const bottom = torso => ({ d: 1, shin: 32, thigh: -98, pelvis: 0.65 * torso, spine: 0.85 * torso, chest: torso, head: 0.45 * torso, uarm: -82, farm: -93 });

export default {
  id: 'squat',
  loaded: true,               // takes external load (planner puts these first in the gym)
  pattern: 'knee',             // movement family used by the workout planner
  repSeconds: 4.2,
  anchor: { point: 'toes' },
  framing: [0, 0.85, 0],
  angles: [{ key: 'knee', at: ['hip', 'knee', 'ankle'] }, { key: 'hip', at: ['shoulder', 'hip', 'knee'] }],
  reads: ['knee', 'hip', 'lean', 'depth'],
  // Bodyweight bottom: torso about parallel to the shins (the deep-squat standard UI-PRMD scores
  // against), thighs just below parallel. Loaded variations set their own lean below.
  poses: { start: { d: 0, uarm: -8, farm: -8 }, end: bottom(33) },
  // Out of the bottom the hips rise a little ahead of the chest, then the torso catches up.
  arcs: [{ from: 0.62, delta: { pelvis: 5, spine: 6, chest: 6, head: 3 } }],
  mistakes: [
    { id: 'valgus', view: 'front', delta: { valgus: 13 } },
    { id: 'heels', view: 'side', delta: { shin: 10, foot: 16 } },
    { id: 'round', view: 'side', delta: { pelvis: -20, spine: 4, chest: 18, head: 8 } },
  ],
  muscles: { quads: 'primary', glutes: 'primary', adductors: 'secondary', hamstrings: 'secondary', erectors: 'stabilizer', core: 'stabilizer', calves: 'stabilizer' },
  variants: [
    { id: 'bodyweight', place: ['home', 'gym'] },
    { id: 'box', place: ['home', 'gym'], poses: { end: bottom(42) }, kit: { scene: ['seatBox'] }, emphasis: { glutes: 1.15, hamstrings: 1.2, quads: 0.9 } },
    { id: 'goblet', place: ['home', 'gym'], poses: { end: bottom(24) }, kit: { hold: 'goblet' }, emphasis: { quads: 1.1, core: 1.25, erectors: 0.85 } },
    { id: 'smith', place: ['gym'], poses: { end: bottom(30) }, kit: { hold: 'barBack', gripX: 0.4, scene: ['smith'] }, emphasis: { quads: 1.15, erectors: 0.75, core: 0.8 } },
    { id: 'barbell', place: ['gym'], poses: { end: bottom(44) }, kit: { hold: 'barBack', gripX: 0.4, scene: ['rack'] },
      emphasis: { glutes: 1.1, hamstrings: 1.15, adductors: 1.15, erectors: 1.35, core: 1.15 } },
  ],
  // The guide: each step sets the camera, the motion and what to highlight.
  steps: [
    { id: 'stance', view: 'front', motion: { still: 0 }, stance: true, setup: true },
    { id: 'brace', view: 'three', motion: { still: 0 }, focus: 'core', colour: 'real' },
    { id: 'down', view: 'side', motion: { loop: [0.1, 0.56], speed: 0.5 }, angles: true, line: true },
    { id: 'bottom', view: 'three', motion: { still: 0.57 }, angles: true, labels: true, line: true },
    { id: 'up', view: 'side', motion: { loop: [0.56, 1], speed: 0.5 }, angles: true, labels: true },
    { id: 'mistakes', view: 'side', motion: { still: 0.57 }, mistakes: true },
    { id: 'plan', view: 'side', motion: { loop: [0, 1], speed: 1 }, plan: true, labels: true },
  ],
  line: 'plumb',
};
