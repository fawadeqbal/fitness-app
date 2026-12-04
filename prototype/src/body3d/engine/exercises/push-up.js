// Push-up: horizontal press with the body held in one straight line. Data only; words are in push-up.en.js.

// A straight body tilted `lean` degrees from vertical (90 = flat); hands are planted by arm IK.
const plank = (lean, d, foot = lean + 6) => ({ d, pelvis: lean, spine: lean, chest: lean, head: lean - 3, thigh: lean, shin: lean, foot });
// Kneeling: the plank pivots at the knees, shins rest on the mat with the feet raised.
const kneeling = (lean, d) => ({ ...plank(lean, d), shin: 112, foot: 150 });

export default {
  id: 'push-up',
  pattern: 'push',             // movement family used by the workout planner
  defaultVariant: 'floor',
  repSeconds: 3.6,
  anchor: { point: 'toes', at: [0, 0.02, -0.72] },
  framing: [0, 0.35, 0.05],
  angles: [{ key: 'elbow', at: ['shoulder', 'elbow', 'wrist'] }, { key: 'body', at: ['shoulder', 'hip', 'ankle'] }],
  reads: ['elbow', 'body', 'depth'],
  poses: { start: plank(71, 0), end: plank(83, 1, 80) },
  mistakes: [
    { id: 'sag', view: 'side', whole: true, delta: { thigh: 6, shin: 6, foot: 4, pelvis: -9, spine: -14, chest: -14, head: -12 } },
    { id: 'pike', view: 'side', whole: true, delta: { thigh: -12, shin: -12, foot: -10, pelvis: 12, spine: 12, chest: 12, head: 10 } },
    { id: 'head', view: 'side', whole: true, delta: { head: 30 } },
  ],
  muscles: { pecs: 'primary', triceps: 'primary', delts: 'secondary', core: 'stabilizer', lats: 'stabilizer', glutes: 'stabilizer', quads: 'stabilizer' },
  variants: [
    { id: 'knees', place: ['home', 'gym'], anchor: { point: 'knees', at: [0, 0.05, -0.32] },
      angles: [{ key: 'elbow', at: ['shoulder', 'elbow', 'wrist'] }, { key: 'body', at: ['shoulder', 'hip', 'knee'] }],
      poses: { start: kneeling(56, 0), end: kneeling(81, 1) }, kit: { hold: 'handsDown', scene: ['mat'] }, emphasis: { pecs: 0.8, triceps: 0.8, core: 0.8 } },
    { id: 'incline', place: ['home', 'gym'], anchor: { point: 'toes', at: [0, 0.02, -0.95] }, framing: [0, 0.5, -0.05],
      poses: { start: plank(47, 0, 55), end: plank(66, 1, 70) }, kit: { hold: 'handsDown', scene: ['handBox'], handBoxM: 0.45 }, emphasis: { pecs: 0.75, triceps: 0.8, delts: 0.85 } },
    { id: 'floor', place: ['home', 'gym'], kit: { hold: 'handsDown', scene: ['mat'] } },
  ],
  steps: [
    { id: 'hands', view: 'front', motion: { still: 0 }, setup: true },
    { id: 'plank', view: 'side', motion: { still: 0 }, focus: 'core', colour: 'real', line: true },
    { id: 'down', view: 'side', motion: { loop: [0.1, 0.56], speed: 0.5 }, angles: true, line: true },
    { id: 'bottom', view: 'three', motion: { still: 0.57 }, angles: true, labels: true },
    { id: 'up', view: 'side', motion: { loop: [0.56, 1], speed: 0.5 }, angles: true, labels: true, line: true },
    { id: 'mistakes', view: 'side', motion: { still: 0.57 }, mistakes: true, line: true },
    { id: 'plan', view: 'three', motion: { loop: [0, 1], speed: 1 }, plan: true, labels: true },
  ],
  line: 'body',
};
