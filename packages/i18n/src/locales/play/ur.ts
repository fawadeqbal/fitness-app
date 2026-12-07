import type { TranslationShape } from '../../types';

/** Quick workouts you can play from any tab, and the richer Progress tab (Urdu). */
export const playUr: TranslationShape['play'] = {
  quick: {
    title: 'فوری ورزشیں',
    hint: 'ایک چنیں اور پلے دبائیں۔ کوئی منصوبہ بندی نہیں۔',
    a11y: 'فوری ورزشیں',
    meta_one: '{{count}} ورزش · {{minutes}} منٹ',
    meta_other: '{{count}} ورزشیں · {{minutes}} منٹ',
    fresh: 'تازہ',
    names: {
      full: 'مکمل جسم',
      chest: 'سینہ',
      back: 'کمر',
      shoulders: 'کندھے',
      arms: 'بازو',
      legs: 'ٹانگیں',
      core: 'پیٹ',
    },
    start: '{{area}} کی فوری ورزش چلائیں',
    restTitle: 'آج حرکت کا دل ہے؟',
    restHint: 'آرام اچھا ہے۔ اگر توانائی ہے تو مختصر ورزش کبھی نقصان نہیں دیتی۔',
    doneTitle: 'آج کا کام مکمل۔ کچھ اضافی؟',
    doneHint: 'کسی تازہ حصے پر چند اضافی منٹ۔',
  },
  level: {
    title: 'لیول {{level}}',
    xp: 'لیول {{next}} تک {{xp}} XP',
    streak_one: '{{count}} ہفتے کا سلسلہ',
    streak_other: '{{count}} ہفتوں کا سلسلہ',
    workouts_one: '{{count}} ورزش',
    workouts_other: '{{count}} ورزشیں',
  },
  week: {
    title: 'اس ہفتے',
    hint: 'اب تک، پچھلے ہفتے کے ساتھ',
    workouts: 'ورزشیں',
    minutes: 'منٹ',
    sets: 'سیٹ',
    volume: 'اٹھایا گیا وزن',
    volumeValue: '{{value}} کلو',
    last: 'پچھلا ہفتہ {{value}}',
    up: 'پچھلے ہفتے سے زیادہ',
    firstWeek: 'آپ کا پہلا ہفتہ۔ ہر سیٹ اہم ہے۔',
  },
  fresh: {
    title: 'تازہ حصے کی ورزش کریں',
    body: 'اس ہفتے آپ کے {{area}} نے سب سے زیادہ آرام کیا۔ ایک فوری ورزش توازن رکھتی ہے۔',
    startBody: 'اس ہفتے ابھی کوئی ورزش نہیں ہوئی۔ کوئی بھی فوری ورزش اچھی شروعات ہے۔',
  },
  activity: {
    emptyTitle: 'اس ہفتے ابھی کوئی فعال منٹ نہیں',
    emptyBody: 'کوئی بھی ورزش مکمل کریں اور بارز بھرنا شروع ہو جائیں گے۔',
  },
  weight: {
    fewTitle: 'آپ کا رجحان یہاں سے شروع ہوتا ہے',
    fewBody: 'اس ہفتے چند بار وزن کریں اور ایک پرسکون رجحان کی لکیر نظر آئے گی۔',
  },
};
