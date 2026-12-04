// 45° leg press: knee and hip extension on a sled, back supported. Data only; words are in leg-press.en.js.
// Leg angles are chosen so the feet travel along one straight line, which the sled's rails follow.

const recline = { pelvis: -45, spine: -50, chest: -52, head: -35, uarm: 15, farm: -10, foot: -127 };

export default {
  id: 'leg-press',
  loaded: true,               // takes external load (planner puts these first in the gym)
  pattern: 'knee',             // movement family used by the workout planner
  repSeconds: 4.2,
  anchor: { point: 'seat', at: [0, 0.5, 0] },
  framing: [0, 0.8, 0.35],
  angles: [{ key: 'knee', at: ['hip', 'knee', 'ankle'] }, { key: 'hip', at: ['shoulder', 'hip', 'knee'] }],
  reads: ['knee', 'hip', 'depth'],
  poses: {
    start: { d: 0, ...recline, thigh: -130, shin: -120 },
    end: { d: 1, ...recline, thigh: -165, shin: -75 },
  },
  mistakes: [
    { id: 'tuck', view: 'side', delta: { pelvis: -18, spine: -6, thigh: -8 } },
    { id: 'valgus', view: 'front', delta: { valgus: 12 } },
  ],
  muscles: { quads: 'primary', glutes: 'primary', adductors: 'secondary', hamstrings: 'secondary', calves: 'stabilizer' },
  variants: [
    { id: 'machine', place: ['gym'], kit: { scene: ['legPress'] } },
  ],
  steps: [
    { id: 'setup', view: 'side', motion: { still: 0 }, setup: true },
    { id: 'brace', view: 'three', motion: { still: 0 }, focus: 'core', colour: 'real' },
    { id: 'down', view: 'side', motion: { loop: [0.1, 0.56], speed: 0.5 }, angles: true },
    { id: 'bottom', view: 'three', motion: { still: 0.57 }, angles: true, labels: true },
    { id: 'up', view: 'side', motion: { loop: [0.56, 1], speed: 0.5 }, angles: true, labels: true },
    { id: 'mistakes', view: 'side', motion: { still: 0.57 }, mistakes: true },
    { id: 'plan', view: 'side', motion: { loop: [0, 1], speed: 1 }, plan: true, labels: true },
  ],
  line: null,
};
