// The movement library: every exercise in the app without a guided motion of its own gets one
// here, keyed by the exercise's id. Each file holds one family of moves.
import { LOWER } from './lower.js';
import { UPPER } from './upper.js';
import { TRUNK } from './trunk.js';
import { CONDITIONING } from './conditioning.js';
import { MOBILITY } from './mobility.js';

const ALL = [...LOWER, ...UPPER, ...TRUNK, ...CONDITIONING, ...MOBILITY];

export const LIBRARY = Object.fromEntries(ALL.map((m) => [m.id, m]));
