// Measured ranges the ten core exercises are checked against, so a motion edit that drifts away
// from how people really move (or a "mistake" that no longer looks wrong) fails a test.
//
// Each entry names a motion, the pose at its hardest point and the side-view measures that
// pose must stay inside. Every common mistake must push at least one measure outside them.
//
// Sources (all free to use; read on 2026-12-07):
//  - UI-PRMD, University of Idaho (Vakanski et al., Data 2018, 3(1):2; data under ODC PDDL,
//    public domain). Its incorrect deep squat: trunk not upright or not past parallel, knees
//    caving in. Incorrect inline lunge: trunk not upright, rear knee to the floor. Incorrect
//    side lunge: knee valgus. Standing shoulder abduction counts as incorrect under 160°.
//    https://www.mdpi.com/2306-5729/3/1/2
//  - Mata et al., "Hip flexion angles during supine range of motion and bodyweight squats",
//    Int J Exerc Sci 2021, 14(1):912. Bodyweight squat at the onset of pelvic tuck: knee about
//    100°, hip about 110°, ankle dorsiflexion about 25°; heels raised: knee about 124°.
//    https://pmc.ncbi.nlm.nih.gov/articles/PMC8439674
//  - Functional Movement Screen deep squat standard (used by UI-PRMD's scoring): the torso
//    stays parallel to the shins or more upright, thighs below parallel.
// Hand positions (hUp, hFwd) are in metres from the shoulder, as in reach.js.
import { jointAngles } from '../core.js';

const SIDE_KEYS = ['knee', 'hip', 'ankle'];

/** Everything a range can name, for one pose: joint angles (R side as kneeR...), body lines, hands. */
export function measures(pose) {
  const v = key => pose[key] ?? 0;
  const left = jointAngles(pose, 'L'), right = jointAngles(pose, 'R');
  const side = key => pose[key + 'L'] ?? pose[key] ?? 0;
  const out = {
    ...left,
    ...Object.fromEntries(SIDE_KEYS.map(k => [k + 'R', right[k]])),
    // Torso against the shins: 0 is parallel, more is leaning further than the shins.
    trunkToShin: left.trunk - side('shin'),
    // How far the thighs sit below level (90 = level).
    thighDrop: -side('thigh'),
    // Straight-body lines: 0 when the thighs, pelvis and chest line up (planks, push-ups).
    hipLine: side('thigh') - v('pelvis'),
    trunkLine: v('chest') - v('pelvis'),
    // Upper back bent over the pelvis: a neutral spine in this rig is about 0.3 x the lean.
    backBend: v('chest') - v('pelvis'),
    // Head against the chest: + = chin tucked towards the chest line, - = looking up.
    neck: v('chest') - v('head'),
    valgus: Math.max(v('valgus'), v('valgusL'), v('valgusR')),
    heel: side('foot'),
    hUp: v('hUp'),
    hFwd: v('hFwd'),
    hOut: v('hOut'),
  };
  return out;
}

/** The ten core exercises (docs/3d-anatomy-and-exercise-assets-research.md, section 9). */
export const CORE_FORM = [
  {
    motion: 'squat-bodyweight', clip: ['squat', 'bodyweight'], at: 'end',
    ranges: { knee: [110, 140], hip: [100, 130], ankle: [25, 40], thighDrop: [90, 105], trunkToShin: [-10, 5], valgus: [0, 3], heel: [-3, 3] },
  },
  {
    motion: 'reverse-lunge', at: 'end',
    // Front (left) knee near 90-110 degrees, trunk upright, back knee bent and clear of the floor.
    ranges: { knee: [85, 115], kneeR: [60, 110], trunk: [0, 15], valgus: [0, 3] },
  },
  {
    motion: 'push-up', clip: ['push-up', 'floor'], at: 'end',
    ranges: { hipLine: [-6, 6], trunkLine: [-6, 6], neck: [0, 12] },
  },
  {
    motion: 'plank', at: 'hold',
    ranges: { hipLine: [-6, 6], trunkLine: [-6, 6], neck: [0, 12] },
  },
  {
    // The floor position: hips above the knees, back about 30 degrees above level, bar over the midfoot.
    motion: 'deadlift', at: 'start',
    ranges: { knee: [65, 100], hip: [90, 120], trunk: [45, 65], backBend: [0, 22], hFwd: [0, 0.1] },
  },
  {
    motion: 'barbell-bench', at: 'end',
    // Bar to the lower chest: below the shoulders, forearms upright over it.
    ranges: { hUp: [-0.24, -0.1], hFwd: [0.08, 0.18] },
  },
  {
    motion: 'shoulder-press', at: 'end',
    ranges: { hUp: [0.5, 0.7], trunk: [-10, 0] },
  },
  {
    motion: 'bicep-curl', at: 'end',
    // Upper arms stay by the sides: the hands finish just in front of the shoulders.
    ranges: { trunk: [-5, 5], hFwd: [0.1, 0.25] },
  },
  {
    motion: 'overhead-tricep-extension', at: 'end',
    ranges: { trunk: [-5, 5], hUp: [0, 0.2] },
  },
  {
    motion: 'lat-pulldown-wide', clip: ['lat-pulldown', 'wide'], at: 'end',
    // A small lean back to clear the face, not a swing.
    ranges: { trunk: [-30, -5], neck: [-12, 12] },
  },
];

/** Rep length bounds in seconds: controlled, but not so slow it looks like a still. */
export const REP_SECONDS = [2.5, 6.5];
