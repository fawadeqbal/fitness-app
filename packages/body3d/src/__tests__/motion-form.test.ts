import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

import { FORM_MISTAKE_IDS } from '../protocol';

const ENGINE = join(__dirname, '../../web/engine');

/** Runs a snippet against the player's own ES modules and returns what it prints as JSON. */
const run = <T>(script: string): T =>
  JSON.parse(
    execFileSync(process.execPath, ['--no-warnings', '--input-type=module', '-e', script], {
      cwd: ENGINE,
      encoding: 'utf8',
    }),
  ) as T;

describe('exercise motion', () => {
  it('keeps the ten core exercises inside measured ranges, with mistakes that look wrong', () => {
    expect(
      run<string[]>(
        "import { checkCoreForm } from './reference/check.js'; console.log(JSON.stringify(checkCoreForm()));",
      ),
    ).toEqual([]);
  });

  it('flags a motion that drifts out of range or a mistake that looks like good form', () => {
    const problems = run<string[]>(`
      import { checkCoreForm } from './reference/check.js';
      import { CORE_FORM } from './reference/form-ranges.js';
      const squat = CORE_FORM[0];
      const drifted = { ...squat, ranges: { ...squat.ranges, knee: [0, 10] } };
      const blind = { ...squat, ranges: { ...squat.ranges, valgus: [0, 90] } };
      console.log(JSON.stringify(checkCoreForm([drifted, blind])));`);
    expect(problems).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/^squat-bodyweight: knee \d+ outside/),
        'squat-bodyweight/valgus: looks the same as good form',
      ]),
    );
  });

  it('moves with a human speed curve and bends lifts without stopping on the way', () => {
    const out = run<{ ease: number[]; arcAtKeys: number[]; arcMid: number; side: number }>(`
      import { minJerk, sampleRep, jointAngles } from './core.js';
      const tl = [{ t: 0, pose: 'a' }, { t: 1, pose: 'b' }];
      const poses = { a: { chest: 0 }, b: { chest: 10 } };
      const arcs = [{ from: 0, delta: { chest: 20 } }];
      console.log(JSON.stringify({
        ease: [0, 0.25, 0.5, 0.75, 1].map(minJerk),
        arcAtKeys: [0, 1].map(t => sampleRep(tl, poses, t, null, arcs).chest),
        arcMid: sampleRep(tl, poses, 0.5, null, arcs).chest,
        side: jointAngles({ thigh: -90, shinL: 10, shin: 0 }, 'L').knee,
      }));`);
    const [start, quarter, half, threeQuarters, end] = out.ease;
    expect(start).toBe(0);
    expect(end).toBe(1);
    expect(half).toBeCloseTo(0.5);
    expect((quarter ?? 0) + (threeQuarters ?? 0)).toBeCloseTo(1);
    expect(out.arcAtKeys[0]).toBeCloseTo(0);
    expect(out.arcAtKeys[1]).toBeCloseTo(10);
    expect(out.arcMid).toBeCloseTo(25);
    expect(out.side).toBe(100);
  });

  it('names every mistake a move can act out, so the app can label it', () => {
    const ids = run<string[]>(`
      import { loadExercises } from './exercises/index.js';
      import { LIBRARY } from './library/index.js';
      const all = [...loadExercises('en'), ...Object.values(LIBRARY)];
      console.log(JSON.stringify([...new Set(all.flatMap(m => (m.mistakes || []).map(x => x.id)))]));`);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) expect(FORM_MISTAKE_IDS).toContain(id);
  });
});
