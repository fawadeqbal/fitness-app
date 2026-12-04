# Adding an exercise

Every exercise is two small files plus one line in `index.js`. The player (rig, viewer,
equipment, guide card, pickers) never changes. Nothing here is specific to any one lift.

## 1. `<id>.js`: the movement, as data

```js
export default {
  id: 'glute-bridge',
  repSeconds: 3.5,                       // one rep at 1× speed
  anchor: { point: 'heels', at: [0, 0.02, 0] },   // 'toes' | 'knees' | 'heels'; `at` omitted = where it stands at rest
  framing: [0, 0.3, 0.2],                // camera target and floor-disc centre (metres)
  angles: [{ key: 'hip', at: ['shoulder', 'hip', 'knee'] }],      // joint-angle overlays: [from, vertex, to]
  reads: ['hip', 'depth'],               // read-outs under the view: any angle key, 'lean', 'depth'
  line: 'body',                          // guide line: 'plumb' (over the midfoot) or 'body' (ankle to shoulder)
  poses: {                               // world segment angles in degrees (see core.js); d = effort progress 0..1
    start: { d: 0, pelvis: 90, spine: 90, chest: 90, head: 90, thigh: -60, shin: 30 },
    end:   { d: 1, pelvis: 70, spine: 70, chest: 80, head: 90, thigh: -60, shin: 30 },
  },
  // timeline: STANDARD_TIMELINE is used unless you give your own [{ t, pose }] list.
  mistakes: [{ id: 'arch', view: 'side', delta: { spine: -15 } }],   // add `whole: true` to show it for the whole rep
  muscles: { glutes: 'primary', hamstrings: 'secondary', core: 'stabilizer' },  // others are 'none'
  variants: [
    { id: 'floor', place: ['home', 'gym'], kit: { scene: ['mat'] } },
    { id: 'barbell', place: ['gym'], kit: { hold: 'barHang', gripX: 0.3, lineZ: 0.2 }, emphasis: { glutes: 1.2 } },
  ],
  steps: [                               // the guide: camera view, motion and highlights per step
    { id: 'setup', view: 'side', motion: { still: 0 }, setup: true },
    { id: 'up', view: 'side', motion: { loop: [0.1, 0.56], speed: 0.5 }, angles: true, line: true },
    { id: 'mistakes', view: 'side', motion: { still: 0.57 }, mistakes: true },
    { id: 'plan', view: 'three', motion: { loop: [0, 1], speed: 1 }, plan: true, labels: true },
  ],
};
```

A variation can override `poses` (merged per pose), `anchor`, `framing`, `angles` and `emphasis`.

**Equipment (`kit`)**
- `hold`: `barBack` (bar on the traps), `goblet` (kettlebell at the chest), `barHang`, `dumbbellsHang`, `bellHang` (straight arms, load over the midfoot at `lineZ`), `handsDown` (hands planted under the shoulders).
- `scene`: `rack`, `smith`, `seatBox`, `handBox` (with `handBoxM` height), `mat`.

Every piece is sized from the variation's own start and end poses, so it fits.

## 2. `<id>.en.js`: the words

These are `name`, `pattern`, five `phases`, and then text for each step (`title`, `body`, `cues`, `checks`, `breath`), each mistake (`n`, `why`, `fix`), the `plan` (`rows`, `easier`, `harder`, `note`) and each variation (`kit`, `n`, `setup`, `note`, optional `rows`).

To add a language, add `<id>.ur.js` with the same shape. If a step, mistake or variation has no text, loading the exercise fails with a message that names what's missing.

## 3. Register it

Import both files in `index.js`, then add the exercise to the list and to `COPY`.

## How this maps to the app

- These definitions would become rows in an `exercises` table, or JSON in Storage, with the same shape. They would be validated with Zod in the exercise repository.
- The player would move into `packages/body3d`.
- The copy would move into `packages/i18n`.
