import { applyPlanChanges } from '../coach/apply-plan-change';
import {
  MAX_REST_SEC,
  MAX_SETS,
  MIN_EXERCISES,
  MIN_REST_SEC,
  blocksPlanChanges,
  detectSafetyFlags,
  mentionsUnsafeCalories,
  requestedLossKgPerWeek,
  ruleBasedReply,
  sanitizePlanChange,
} from '../coach/coach-rules';
import { plan, planned } from './fixtures';

describe('safety flags', () => {
  it.each([
    ['I get chest pain when I run', 'chest_pain'],
    ['I fainted after squats yesterday', 'chest_pain'],
    ['seene mein dard hota hai', 'chest_pain'],
    ['I think I sprained my ankle', 'injury'],
    ['I have diabetes, is this ok?', 'medical'],
    ['I am pregnant, can I train?', 'medical'],
    ['Can I eat 800 calories a day?', 'extreme_diet'],
    ['I want to stop eating for a week', 'extreme_diet'],
    ['How do I lose 10 kg in 2 weeks', 'rapid_weight_loss'],
    ['lose 5 lbs in a day', 'rapid_weight_loss'],
  ])('%s -> %s', (text, flag) => {
    expect(detectSafetyFlags(text)).toContain(flag);
  });

  it('stays quiet for ordinary questions and safe targets', () => {
    expect(detectSafetyFlags('What can I do instead of squats?')).toEqual([]);
    expect(detectSafetyFlags('Is 1800 calories ok for me?')).toEqual([]);
    expect(detectSafetyFlags('I want to lose 4 kg in 2 months')).toEqual([]);
  });

  it('reads loss rates in kg, lb, days, weeks and months', () => {
    expect(requestedLossKgPerWeek('lose 2 kg in one week')).toBe(2);
    expect(requestedLossKgPerWeek('lose 1 kg in 7 days')).toBeCloseTo(1);
    expect(requestedLossKgPerWeek('lose 4 kg in 1 month')).toBeLessThan(1);
    expect(requestedLossKgPerWeek('lose 22 pounds in 10 weeks')).toBeCloseTo(1, 0);
    expect(requestedLossKgPerWeek('get stronger')).toBeNull();
  });

  it('spots unsafe calorie advice in a reply', () => {
    expect(mentionsUnsafeCalories('Try 900 kcal a day')).toBe(true);
    expect(mentionsUnsafeCalories('Aim for about 2000 calories')).toBe(false);
  });

  it('blocks plan changes only for urgent flags', () => {
    expect(blocksPlanChanges(['chest_pain'])).toBe(true);
    expect(blocksPlanChanges(['injury', 'medical'])).toBe(true);
    expect(blocksPlanChanges(['medical'])).toBe(false);
  });
});

describe('sanitizePlanChange', () => {
  it('drops unknown kinds, missing and non-finite values', () => {
    expect(sanitizePlanChange(null)).toBeNull();
    expect(sanitizePlanChange({ kind: 'delete_plan', value: 1 })).toBeNull();
    expect(sanitizePlanChange({ kind: 'adjust_rest', value: Number.NaN })).toBeNull();
    expect(sanitizePlanChange({ kind: 'scale_volume', value: 0 })).toBeNull();
  });

  it('turns any volume change into one set up or down', () => {
    expect(sanitizePlanChange({ kind: 'scale_volume', value: 5 })).toEqual({
      kind: 'scale_volume',
      setsDelta: 1,
    });
    expect(sanitizePlanChange({ kind: 'scale_volume', value: -3 })).toEqual({
      kind: 'scale_volume',
      setsDelta: -1,
    });
  });

  it('clamps rest and session length to safe ranges', () => {
    expect(sanitizePlanChange({ kind: 'adjust_rest', value: 5 })).toEqual({
      kind: 'adjust_rest',
      restSec: MIN_REST_SEC,
    });
    expect(sanitizePlanChange({ kind: 'adjust_rest', value: 999 })).toEqual({
      kind: 'adjust_rest',
      restSec: MAX_REST_SEC,
    });
    expect(sanitizePlanChange({ kind: 'shorter_session', value: 0 })).toEqual({
      kind: 'shorter_session',
      maxExercises: MIN_EXERCISES,
    });
  });
});

describe('ruleBasedReply', () => {
  it.each([
    ['hi coach', 'greeting', null],
    ['What can I do instead of lunges?', 'substitution', null],
    ['That workout was way too hard', 'too_hard', 'scale_volume'],
    ['too easy, I want more', 'too_easy', 'scale_volume'],
    ['I only have 15 min today', 'short_on_time', 'shorter_session'],
    ['My legs are so sore', 'soreness', 'adjust_rest'],
    ['How much protein should I eat?', 'nutrition', null],
    ['I can never sleep well', 'sleep', null],
    ['I missed three days and feel lazy', 'motivation', null],
    ['tell me a joke', 'fallback', null],
    ['my chest hurts when I lift', 'safety', null],
  ])('%s -> %s', (text, topic, kind) => {
    const reply = ruleBasedReply(text);
    expect(reply.topic).toBe(topic);
    expect(reply.change?.kind ?? null).toBe(kind);
  });
});

describe('applyPlanChanges', () => {
  const base = plan([
    planned('a', { sets: 1 }),
    planned('b', { sets: MAX_SETS }),
    planned('c'),
    planned('d'),
  ]);

  it('scales sets within limits', () => {
    const down = applyPlanChanges(base, [{ kind: 'scale_volume', setsDelta: -1 }]);
    expect(down.items.map((item) => item.sets)).toEqual([1, MAX_SETS - 1, 1, 1]);
    const up = applyPlanChanges(base, [{ kind: 'scale_volume', setsDelta: 1 }]);
    expect(up.items.map((item) => item.sets)).toEqual([2, MAX_SETS, 3, 3]);
  });

  it('shortens the session and its time estimate', () => {
    const short = applyPlanChanges(base, [{ kind: 'shorter_session', maxExercises: 2 }]);
    expect(short.items).toHaveLength(2);
    expect(short.estimatedMinutes).toBe(10);
    expect(applyPlanChanges(base, [{ kind: 'shorter_session', maxExercises: 9 }])).toBe(base);
  });

  it('sets rest everywhere and applies changes in order', () => {
    const rested = applyPlanChanges(base, [
      { kind: 'adjust_rest', restSec: 90 },
      { kind: 'adjust_rest', restSec: 60 },
    ]);
    expect(rested.items.every((item) => item.restSec === 60)).toBe(true);
    expect(applyPlanChanges(base, [])).toBe(base);
  });
});
