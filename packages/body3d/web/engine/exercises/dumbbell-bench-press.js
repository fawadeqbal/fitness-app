// Dumbbell bench press: horizontal press lying on a flat bench. Data only; words are in dumbbell-bench-press.en.js.

const lying = { pelvis: -90, spine: -88, chest: -86, head: -90, thigh: -68, shin: 10, foot: 0 };

export default {
  id: 'dumbbell-bench-press',
  loaded: true,               // takes external load (planner puts these first in the gym)
  pattern: 'push',             // movement family used by the workout planner
  repSeconds: 3.6,
  anchor: { point: 'back', at: [0, 0.47, 0.25] },
  framing: [0, 0.75, -0.2],
  angles: [{ key: 'elbow', at: ['shoulder', 'elbow', 'wrist'], in3d: true }],
  reads: ['elbow', 'depth'],
  poses: { start: { d: 0, ...lying }, end: { d: 1, ...lying } },
  mistakes: [
    { id: 'arch', view: 'side', whole: true, delta: { spine: 14, chest: 10 } },
    { id: 'head', view: 'side', whole: true, delta: { head: 35 } },
  ],
  muscles: { pecs: 'primary', triceps: 'primary', delts: 'secondary', lats: 'stabilizer', forearms: 'stabilizer', core: 'stabilizer' },
  variants: [
    { id: 'dumbbells', place: ['home', 'gym'], kit: { hold: 'press', scene: ['bench'] } },
  ],
  steps: [
    { id: 'setup', view: 'three', motion: { still: 0 }, setup: true },
    { id: 'brace', view: 'side', motion: { still: 0 }, focus: 'lats', colour: 'real' },
    { id: 'down', view: 'side', motion: { loop: [0.1, 0.56], speed: 0.5 }, angles: true },
    { id: 'bottom', view: 'front', motion: { still: 0.57 }, angles: true, labels: true },
    { id: 'up', view: 'three', motion: { loop: [0.56, 1], speed: 0.5 }, angles: true, labels: true },
    { id: 'mistakes', view: 'side', motion: { still: 0.57 }, mistakes: true },
    { id: 'plan', view: 'three', motion: { loop: [0, 1], speed: 1 }, plan: true, labels: true },
  ],
  line: null,
};
