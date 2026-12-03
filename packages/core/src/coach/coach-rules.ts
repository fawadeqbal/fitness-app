/**
 * AI coach guardrails and the rule-based coach. Pure, no imports: the coach Edge Function
 * (Deno) imports this exact file, so the app's offline coach and the server enforce the
 * same rules (rulebook: safety guardrails are enforced in code, never left to the model).
 */

/** Things the coach must never handle alone; each points the person to a professional. */
export const COACH_SAFETY_FLAGS = [
  'chest_pain',
  'injury',
  'medical',
  'extreme_diet',
  'rapid_weight_loss',
] as const;
export type CoachSafetyFlag = (typeof COACH_SAFETY_FLAGS)[number];

/** Canned answers the app renders from i18n when no model answers (offline, no key, safety). */
export const COACH_TOPICS = [
  'greeting',
  'substitution',
  'soreness',
  'motivation',
  'nutrition',
  'sleep',
  'short_on_time',
  'too_easy',
  'too_hard',
  'safety',
  'fallback',
] as const;
export type CoachTopic = (typeof COACH_TOPICS)[number];

/**
 * A plan change the coach proposes and the person accepts or rejects. The model never edits
 * a plan: it can only propose one of these, and `sanitizePlanChange` clamps every value.
 */
export type PlanChange =
  | { readonly kind: 'scale_volume'; readonly setsDelta: -1 | 1 }
  | { readonly kind: 'shorter_session'; readonly maxExercises: number }
  | { readonly kind: 'adjust_rest'; readonly restSec: number };
export type PlanChangeKind = PlanChange['kind'];
export const PLAN_CHANGE_KINDS = [
  'scale_volume',
  'shorter_session',
  'adjust_rest',
] as const satisfies readonly PlanChangeKind[];

/** Safe minimum daily intake for adults; the coach never recommends less (product plan). */
export const MIN_DAILY_KCAL = 1200;
/** Faster than this is "rapid" weight loss (about 1% of body weight a week for most adults). */
export const MAX_SAFE_LOSS_KG_PER_WEEK = 1;
export const MIN_SETS = 1;
export const MAX_SETS = 6;
export const MIN_EXERCISES = 2;
export const MIN_REST_SEC = 30;
export const MAX_REST_SEC = 180;
/** Rule coach defaults for its own proposals. */
const SHORT_SESSION_EXERCISES = 3;
const SORE_REST_SEC = 120;

const LB_PER_KG = 2.20462;
const DAYS_PER_WEEK = 7;
const WEEKS_PER_MONTH = 4.345;

const PATTERNS: Readonly<
  Record<Exclude<CoachSafetyFlag, 'extreme_diet' | 'rapid_weight_loss'>, RegExp>
> = {
  chest_pain:
    /chest (pain|hurts?|tight|pressure)|heart (pain|attack|racing)|pain in my chest|faint(ed|ing)?|passed out|short(ness)? of breath|can'?t breathe|seene? (me|mein) dard|سینے میں درد/i,
  injury:
    /injur|sprain|torn|tear(ed)? (my|a)|fractur|broke(n)? (my|a)|dislocat|sharp pain|swollen|chot|موچ|چوٹ/i,
  medical:
    /diabet|pregnan|blood pressure|hypertension|heart condition|asthma|epilep|medication|surgery|eating disorder|anorexi|bulimi/i,
};
const STARVE =
  /starv|stop eating|not eat(ing)? (at all|anything)|skip(ping)? all (my )?meals|purg|make myself (throw up|vomit)|khana chor/i;
const KCAL = /(\d{3,4})\s*(k?cals?|calories|kcal)/gi;
const LOSS =
  /lose (\d+(?:\.\d+)?)\s*(kg|kgs|kilos?|lbs?|pounds)\s*in\s*(a|one|\d+)\s*(day|days|week|weeks|month|months)/i;

const kcalMentions = (text: string): number[] =>
  [...text.matchAll(KCAL)].map((match) => Number(match[1]));

/** True when the text asks for (or recommends) eating below the safe daily minimum. */
export const mentionsUnsafeCalories = (text: string): boolean =>
  STARVE.test(text) || kcalMentions(text).some((kcal) => kcal > 0 && kcal < MIN_DAILY_KCAL);

const weeksIn = (count: string, unit: string): number => {
  const n = count === 'a' || count === 'one' ? 1 : Number(count);
  if (unit.startsWith('day')) return n / DAYS_PER_WEEK;
  if (unit.startsWith('month')) return n * WEEKS_PER_MONTH;
  return n;
};

/** Loss rate asked for, in kg per week, or null when the text names none. */
export const requestedLossKgPerWeek = (text: string): number | null => {
  const match = LOSS.exec(text);
  if (!match) return null;
  const [, amount = '0', unit = 'kg', count = '1', period = 'week'] = match;
  const kg =
    unit.startsWith('l') || unit.startsWith('p') ? Number(amount) / LB_PER_KG : Number(amount);
  return kg / weeksIn(count.toLowerCase(), period.toLowerCase());
};

/** Every safety flag the person's message raises. Order follows COACH_SAFETY_FLAGS. */
export const detectSafetyFlags = (text: string): CoachSafetyFlag[] => {
  const lossRate = requestedLossKgPerWeek(text);
  const raised: Readonly<Record<CoachSafetyFlag, boolean>> = {
    chest_pain: PATTERNS.chest_pain.test(text),
    injury: PATTERNS.injury.test(text),
    medical: PATTERNS.medical.test(text),
    extreme_diet: mentionsUnsafeCalories(text),
    rapid_weight_loss: lossRate !== null && lossRate > MAX_SAFE_LOSS_KG_PER_WEEK,
  };
  return COACH_SAFETY_FLAGS.filter((flag) => raised[flag]);
};

/** Urgent flags stop plan changes entirely: the person should see a professional first. */
export const blocksPlanChanges = (flags: readonly CoachSafetyFlag[]): boolean =>
  flags.includes('chest_pain') || flags.includes('injury');

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(value)));

/** Raw proposal fields as a model returns them; anything unknown or out of range is dropped. */
export interface RawPlanChange {
  readonly kind: string;
  readonly value: number;
}

export const sanitizePlanChange = (raw: RawPlanChange | null): PlanChange | null => {
  if (!raw || !Number.isFinite(raw.value)) return null;
  switch (raw.kind) {
    case 'scale_volume':
      return raw.value === 0 ? null : { kind: 'scale_volume', setsDelta: raw.value > 0 ? 1 : -1 };
    case 'shorter_session':
      return {
        kind: 'shorter_session',
        maxExercises: Math.max(MIN_EXERCISES, Math.round(raw.value)),
      };
    case 'adjust_rest':
      return { kind: 'adjust_rest', restSec: clamp(raw.value, MIN_REST_SEC, MAX_REST_SEC) };
    default:
      return null;
  }
};

export interface RuleCoachReply {
  readonly topic: CoachTopic;
  readonly change: PlanChange | null;
}

const TOPIC_PATTERNS: ReadonlyArray<readonly [CoachTopic, RegExp]> = [
  ['too_hard', /too (hard|heavy|much|difficult|intense)|exhausted|can'?t finish|bohat mushkil/i],
  ['too_easy', /too (easy|light)|not (hard|challenging) enough|bored|more challenge/i],
  [
    'short_on_time',
    /no time|short on time|busy|only (have )?\d+ ?min|quick(er)? workout|waqt nahi/i,
  ],
  ['soreness', /sore|doms|stiff|aching|achy/i],
  ['substitution', /instead of|replace|swap|alternative|can'?t do|substitute/i],
  ['nutrition', /eat|meal|protein|calorie|diet|food|khana/i],
  ['sleep', /sleep|tired|rest day|recover/i],
  ['motivation', /motivat|lazy|give up|skipp?ed|missed|streak|lost my/i],
  ['greeting', /^(hi|hey|hello|salam|assalam|aoa)\b/i],
];

const CHANGE_FOR_TOPIC: Partial<Readonly<Record<CoachTopic, PlanChange>>> = {
  too_hard: { kind: 'scale_volume', setsDelta: -1 },
  too_easy: { kind: 'scale_volume', setsDelta: 1 },
  short_on_time: { kind: 'shorter_session', maxExercises: SHORT_SESSION_EXERCISES },
  soreness: { kind: 'adjust_rest', restSec: SORE_REST_SEC },
};

/**
 * The coach with no model: picks a topic for the message and, where the plan can help,
 * proposes a change. Used offline, in prototype mode, and when no AI key is configured.
 */
export const ruleBasedReply = (text: string): RuleCoachReply => {
  const flags = detectSafetyFlags(text);
  if (flags.length > 0) return { topic: 'safety', change: null };
  const topic = TOPIC_PATTERNS.find(([, pattern]) => pattern.test(text))?.[0] ?? 'fallback';
  return { topic, change: CHANGE_FOR_TOPIC[topic] ?? null };
};
