// Pure domain logic shared by every exercise: no DOM, no three.js, time is always passed in.
//
// A pose is a set of segment angles in degrees, measured in the side (sagittal) view
// against the world, so they read like a coach's notes: "shins 30° forward, torso 40°".
//   pelvis, spine, chest, head      0 = upright, + = top tips forward
//   thigh, shin, uarm, farm         0 = hanging straight down, + = lower end swings back
//   foot                            0 = flat, + = toes point down (heel up)
//   valgus                          knees caving in (frontal plane)
//   armOut                          arms raised out to the side (frontal plane)
//   wrist                           - = hand bent back, so a straight arm rests a flat palm on the floor
//   shrug                           shoulders lifted towards the ears, in metres
// Any key can be given per side (thighL, shinR...) for one-sided moves such as lunges.
// `d` is the effort progress of the rep: 0 at the start position, 1 at the hardest point.

export const DEG = Math.PI / 180;
export const easeInOut = x => (x < 0.5 ? 2 * x * x : 1 - ((-2 * x + 2) ** 2) / 2);
/** Minimum-jerk speed profile (Flash & Hogan, 1985): the bell-shaped speed curve measured in
 *  human point-to-point movements. Softer starts and stops than easeInOut, so reps look lifted. */
export const minJerk = x => x * x * x * (10 + x * (6 * x - 15));

/** The usual rep: hold, lower, pause, return, lockout. Exercises can define their own. */
export const STANDARD_TIMELINE = [
  { t: 0, pose: 'start' }, { t: 0.12, pose: 'start' }, { t: 0.52, pose: 'end' },
  { t: 0.62, pose: 'end' }, { t: 0.9, pose: 'start' }, { t: 1, pose: 'start' },
];

// A side key (thighL) missing from one pose falls back to that pose's shared key (thigh), then 0,
// so a pose that only lifts one leg does not drop the other one to zero mid-blend.
const valueOf = (pose, key) => pose[key] ?? (/[LR]$/.test(key) ? pose[key.slice(0, -1)] : undefined) ?? 0;

function mixPose(a, b, k) {
  const out = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) out[key] = valueOf(a, key) + (valueOf(b, key) - valueOf(a, key)) * k;
  return out;
}

/** Pose and effort progress at rep time t (0..1). A mistake's delta grows with progress,
 *  or applies throughout when it is a `whole`-rep fault (such as sagging hips).
 *  `arcs` bend a move between two keyframes without stopping on the way: each is
 *  { from, delta } and adds `delta` at full strength halfway through the segment that starts
 *  at time `from`, fading to nothing at both ends. Real lifts are not straight blends: the
 *  hips rise a little ahead of the chest out of a squat, the knees straighten before the hips
 *  in a deadlift. */
export function sampleRep(timeline, poses, t, mistake = null, arcs = null) {
  let i = 0;
  while (i < timeline.length - 2 && t >= timeline[i + 1].t) i++;
  const a = timeline[i], b = timeline[i + 1];
  const u = b.t > a.t ? Math.min(Math.max((t - a.t) / (b.t - a.t), 0), 1) : 0;
  // A keyframe marked `linear` moves on at a steady speed (a crank) instead of easing into the next.
  const k = a.linear ? u : minJerk(u);
  const pose = mixPose(poses[a.pose], poses[b.pose], k);
  const arc = arcs?.find(c => Math.abs(c.from - a.t) < 1e-6);
  if (arc) addDelta(pose, arc.delta, Math.sin(Math.PI * k));
  if (mistake) addDelta(pose, mistake.delta, mistake.whole ? 1 : pose.d ?? 0);
  return pose;
}

function addDelta(pose, delta, k) {
  for (const key in delta) pose[key] = valueOf(pose, key) + delta[key] * k;
}

/**
 * Side-view joint angles of a pose in degrees, for one side ('L' or 'R'), so a motion can be
 * checked against measured ranges: knee and hip flexion (0 = straight), ankle dorsiflexion
 * (shin forward of the foot; 0 = standing) and trunk lean (chest from vertical).
 */
export function jointAngles(pose, side = 'L') {
  const v = key => valueOf(pose, key + side);
  return {
    knee: v('shin') - v('thigh'),
    hip: valueOf(pose, 'pelvis') - v('thigh'),
    ankle: v('shin') - v('foot'),
    trunk: valueOf(pose, 'chest'),
  };
}

export const phaseIndexAt = (phases, t) => phases.findIndex(p => t >= p.a && t < p.b + 1e-9);

/** Illustrative effort 0..100 by muscle role, progress and direction (rising = lifting), scaled by a variation's emphasis. */
export function effort(role, d, isRising, emphasis = 1) {
  return Math.min(100, baseEffort(role, d, isRising) * emphasis);
}
function baseEffort(role, d, isRising) {
  if (role === 'primary') return 18 + 72 * d + (isRising ? 10 : 0);
  if (role === 'secondary') return 10 + 48 * d + (isRising ? 6 : 0);
  if (role === 'stabilizer') return 22 + 28 * d;
  return 4;
}

/** Advance rep time within a loop window [from, to] at a playback speed. */
export function advance(t, dtSeconds, speed, [from, to] = [0, 1], repSeconds = 4) {
  const next = t + (dtSeconds * speed) / repSeconds;
  if (next <= to) return Math.max(next, from);
  return from + ((next - to) % Math.max(to - from, 1e-6));
}

/** Guide state machine: index within bounds. */
export const stepTo = (index, count) => Math.min(Math.max(index, 0), count - 1);

/** Variations that can be done in a place ('home', 'gym' or 'all'). */
export const variantsFor = (exercise, place) => exercise.variants.filter(v => place === 'all' || v.place.includes(place));
