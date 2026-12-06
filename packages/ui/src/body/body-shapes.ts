/** Muscles the body map can draw. Same ids as `MuscleId` in @fitness/core. */
export type BodyMuscle =
  | 'chest'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'lats'
  | 'traps'
  | 'lowerBack'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'calves';

export type BodySide = 'front' | 'back';

/** viewBox of every shape below. */
export const BODY_VIEWBOX = { width: 200, height: 410 } as const;

/** Left-side shapes (viewer's left); the right side is drawn mirrored. */
export const MUSCLE_SHAPES: Readonly<
  Record<BodySide, Partial<Record<BodyMuscle, readonly string[]>>>
> = {
  front: {
    shoulders: [
      'M71,71C58,71 49,82 49,97C49,104 52,109 57,110C61,99 68,90 79,84C80,77 77,71 71,71Z',
    ],
    chest: ['M98,79L82,79C71,84 64,95 64,108C71,119 86,121 98,117Z'],
    biceps: [
      'M53,113C48,124 47,138 50,150C56,153 62,151 65,147C67,134 65,121 61,111C58,109 55,110 53,113Z',
    ],
    forearms: [
      'M50,155C46,170 44,186 44,198C48,201 52,201 56,199C61,185 64,170 65,152C60,155 55,156 50,155Z',
    ],
    abs: ['M87,122h11v16h-11z', 'M87,141h11v16h-11z', 'M87,160h11v16h-11z', 'M88,179h10v20h-10z'],
    obliques: ['M84,123C75,125 69,135 69,149C69,165 73,181 82,198L84,198Z'],
    quads: [
      'M79,208C69,222 65,250 67,280C69,296 74,304 81,304C87,300 93,289 96,270C98,250 98,227 96,211Z',
    ],
    calves: ['M73,326C69,346 69,370 73,390L84,390C88,370 90,346 88,326C84,323 77,323 73,326Z'],
  },
  back: {
    traps: ['M100,61L100,112C93,101 85,90 73,80C81,73 90,67 100,61Z'],
    shoulders: [
      'M71,71C58,71 49,82 49,97C49,104 52,109 57,110C61,99 68,90 77,83C77,77 76,72 71,71Z',
    ],
    lats: ['M98,114C88,109 79,97 71,90C66,104 66,124 72,140C80,152 90,160 98,165Z'],
    triceps: [
      'M53,113C48,124 47,138 50,150C56,153 62,151 65,147C67,134 65,121 61,111C58,109 55,110 53,113Z',
    ],
    forearms: [
      'M50,155C46,170 44,186 44,198C48,201 52,201 56,199C61,185 64,170 65,152C60,155 55,156 50,155Z',
    ],
    lowerBack: ['M98,168C90,166 84,168 82,172L82,198L98,198Z'],
    glutes: ['M98,202C86,200 74,206 70,218C68,234 76,248 90,248C96,246 98,240 98,232Z'],
    hamstrings: [
      'M72,252C68,272 68,290 72,304C78,308 88,306 94,300C96,284 96,267 94,252C86,254 78,254 72,252Z',
    ],
    calves: [
      'M71,324C65,340 66,358 74,368C80,370 84,364 86,358C90,346 90,333 86,324C81,321 75,321 71,324Z',
    ],
  },
};

/** Head, hands, hips, knees and feet: drawn neutral so the figure reads as a body. */
export const BODY_FRAME =
  'M100,12C88,12 80,22 80,36C80,48 87,57 93,59L92,69L108,69L107,59C113,57 120,48 120,36C120,22 112,12 100,12Z' +
  'M42,203C38,209 38,218 42,224C46,228 52,227 55,222C57,215 56,207 55,202Z' +
  'M158,203C162,209 162,218 158,224C154,228 148,227 145,222C143,215 144,207 145,202Z' +
  'M82,198L118,198L120,206C112,210 104,212 100,212C96,212 88,210 80,206Z' +
  'M74,306C72,312 72,320 75,324L88,324C91,318 91,310 88,305Z' +
  'M126,306C128,312 128,320 125,324L112,324C109,318 109,310 112,305Z' +
  'M72,392C68,398 68,404 74,406L88,406C90,401 88,396 85,392Z' +
  'M128,392C132,398 132,404 126,406L112,406C110,401 112,396 115,392Z';

/** Which side shows each muscle best: used to pick the view for a selected muscle. */
export const MUSCLE_SIDE: Readonly<Record<BodyMuscle, BodySide>> = {
  chest: 'front',
  shoulders: 'front',
  biceps: 'front',
  triceps: 'back',
  forearms: 'front',
  abs: 'front',
  obliques: 'front',
  quads: 'front',
  hamstrings: 'back',
  glutes: 'back',
  calves: 'back',
  traps: 'back',
  lats: 'back',
  lowerBack: 'back',
};

/** The side that shows a move's main muscle, so the body faces the right way. */
export const sideForMuscles = (muscles: readonly BodyMuscle[]): BodySide => {
  const main = muscles[0];
  return main === undefined ? 'front' : MUSCLE_SIDE[main];
};
