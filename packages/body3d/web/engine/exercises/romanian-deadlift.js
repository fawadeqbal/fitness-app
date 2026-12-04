// Romanian deadlift: hip hinge with soft knees; the load hangs from straight arms over the
// midfoot. Data only; words are in romanian-deadlift.en.js.

export default {
  id: 'romanian-deadlift',
  loaded: true,               // takes external load (planner puts these first in the gym)
  pattern: 'hinge',             // movement family used by the workout planner
  repSeconds: 4.6,
  anchor: { point: 'toes' },
  framing: [0, 0.8, 0],
  angles: [{ key: 'hip', at: ['shoulder', 'hip', 'knee'] }, { key: 'knee', at: ['hip', 'knee', 'ankle'] }],
  reads: ['hip', 'knee', 'lean', 'depth'],
  poses: {
    start: { d: 0 },
    end: { d: 1, thigh: -22, shin: 6, pelvis: 62, spine: 64, chest: 65, head: 50 },
  },
  mistakes: [
    { id: 'round', view: 'side', delta: { pelvis: -14, spine: 10, chest: 24, head: 12 } },
    { id: 'squat', view: 'side', delta: { thigh: -34, shin: 18, pelvis: -22, spine: -22, chest: -22, head: -16 } },
    { id: 'look', view: 'side', delta: { head: -45 } },
  ],
  muscles: { hamstrings: 'primary', glutes: 'primary', erectors: 'secondary', adductors: 'secondary', forearms: 'stabilizer', traps: 'stabilizer', lats: 'stabilizer', core: 'stabilizer' },
  variants: [
    { id: 'dumbbells', place: ['home', 'gym'], kit: { hold: 'dumbbellsHang', gripX: 0.2, lineZ: 0.11 } },
    { id: 'kettlebell', place: ['home', 'gym'], kit: { hold: 'bellHang', gripX: 0.05, lineZ: 0.13 }, emphasis: { forearms: 1.2 } },
    { id: 'barbell', place: ['gym'], kit: { hold: 'barHang', gripX: 0.24, lineZ: 0.115 }, emphasis: { erectors: 1.15, traps: 1.2, forearms: 1.2 } },
  ],
  steps: [
    { id: 'stance', view: 'front', motion: { still: 0 }, setup: true },
    { id: 'brace', view: 'three', motion: { still: 0 }, focus: 'lats', colour: 'real' },
    { id: 'down', view: 'side', motion: { loop: [0.1, 0.56], speed: 0.5 }, angles: true, line: true },
    { id: 'bottom', view: 'three', motion: { still: 0.57 }, angles: true, labels: true, line: true },
    { id: 'up', view: 'side', motion: { loop: [0.56, 1], speed: 0.5 }, angles: true, labels: true },
    { id: 'mistakes', view: 'side', motion: { still: 0.57 }, mistakes: true },
    { id: 'plan', view: 'side', motion: { loop: [0, 1], speed: 1 }, plan: true, labels: true },
  ],
  line: 'plumb',
};
