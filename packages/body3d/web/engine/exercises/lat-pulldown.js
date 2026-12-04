// Lat pulldown: vertical pull on a cable machine, seated with the thighs locked under rollers.
// Data only; words are in lat-pulldown.en.js.

const seated = { thigh: -70, shin: 5, foot: 0 };

export default {
  id: 'lat-pulldown',
  loaded: true,               // takes external load (planner puts these first in the gym)
  pattern: 'pull',             // movement family used by the workout planner
  repSeconds: 3.8,
  anchor: { point: 'seat', at: [0, 0.46, 0] },
  framing: [0, 1.15, 0.15],
  angles: [{ key: 'elbow', at: ['shoulder', 'elbow', 'wrist'], in3d: true }],
  reads: ['elbow', 'lean', 'depth'],
  poses: {
    start: { d: 0, ...seated, pelvis: -8, spine: -8, chest: -6, head: 0 },
    end: { d: 1, ...seated, pelvis: -14, spine: -18, chest: -20, head: -10 },
  },
  mistakes: [
    { id: 'swing', view: 'side', delta: { pelvis: -18, spine: -22, chest: -24, head: -10 } },
    { id: 'hunch', view: 'side', whole: true, delta: { spine: 8, chest: 22, head: 22 } },
  ],
  muscles: { lats: 'primary', biceps: 'secondary', traps: 'secondary', delts: 'secondary', forearms: 'stabilizer', core: 'stabilizer' },
  variants: [
    { id: 'wide', place: ['gym'], kit: { hold: 'pulldown', gripX: 0.36, scene: ['pulldown'] } },
    { id: 'close', place: ['gym'], kit: { hold: 'pulldown', gripX: 0.22, scene: ['pulldown'] }, emphasis: { biceps: 1.2, lats: 0.95 } },
  ],
  steps: [
    { id: 'setup', view: 'side', motion: { still: 0 }, setup: true },
    { id: 'brace', view: 'three', motion: { still: 0 }, focus: 'lats', colour: 'real' },
    { id: 'down', view: 'side', motion: { loop: [0.1, 0.56], speed: 0.5 }, angles: true },
    { id: 'bottom', view: 'back', motion: { still: 0.57 }, angles: true, labels: true },
    { id: 'up', view: 'side', motion: { loop: [0.56, 1], speed: 0.5 }, angles: true, labels: true },
    { id: 'mistakes', view: 'side', motion: { still: 0.57 }, mistakes: true },
    { id: 'plan', view: 'three', motion: { loop: [0, 1], speed: 1 }, plan: true, labels: true },
  ],
  line: null,
};
