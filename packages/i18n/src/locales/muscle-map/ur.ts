import type { TranslationShape } from '../../types';

/** The Muscle Map redesign (Urdu). */
export const muscleMapUr: TranslationShape['muscleMap'] = {
  library: {
    weekTitle: 'اس ہفتے',
    hint: 'کسی پٹھے کو ٹیپ کریں اور اس کی ورزشیں دیکھیں',
    firstTitle: 'آپ کا باڈی میپ',
    firstHint:
      'ابھی کچھ درج نہیں۔ کسی بھی پٹھے کو ٹیپ کر کے شروع کریں؛ ٹریننگ کے ساتھ یہ یہاں روشن ہوں گے۔',
    mapA11y: '{{side}} رخ۔ اس ہفتے کام ہوا: {{list}}۔',
    noneWorked: 'ابھی کچھ نہیں',
    areas: 'جسم کے حصے',
    popular: 'آپ کے جم میں مقبول',
    filter: 'اپنے جم کا سامان',
    close: 'بند کریں',
    count_one: '{{count}} ورزش',
    count_other: '{{count}} ورزشیں',
    show: { label: 'دکھائیں', all: 'سب', popular: 'مقبول', threeD: 'تھری ڈی' },
    emptyFilter: 'یہاں کچھ نہیں ملا۔ "سب" آزمائیں۔',
  },
  guide: {
    works: 'یہ کن پٹھوں پر کام کرتی ہے',
    main: 'اہم پٹھا',
    helps: 'مدد کرتے ہیں',
    notInGym: 'آپ کے جم میں اس کا سامان نہیں ہے',
    notInGymBody: 'یہ متبادل آپ کے سامان سے اسی حصے پر کام کرتے ہیں۔',
    mapA11y: '{{side}} منظر۔ {{muscles}}',
    editKit: 'اپنے جم کا سامان بدلیں',
  },
  player: {
    exerciseOf: 'ورزش {{current}} از {{total}}',
    setLabel: 'سیٹ {{number}}',
    setsA11y: 'سیٹ {{current}} از {{total}}۔ مکمل: {{done}}',
    noneDone: 'ابھی کوئی نہیں',
    exerciseDone: 'ورزش مکمل',
    chipWeighted: '{{weight}} × {{value}}',
    chipReps: '× {{value}}',
    chipTimed: '{{value}} سیکنڈ',
    exerciseDoneA11y: 'کام ہوا: {{list}}',
    upNext: 'اگلی',
    restOf: '{{total}} میں سے',
  },
  today: {
    eyebrow: 'آج کی ورزش',
    targets: '{{list}} پر کام',
    restEyebrow: 'آرام کا دن',
    restTitle: 'آرام بھی ٹریننگ ہے',
    restBody: 'آج آپ کے پٹھے دوبارہ بنتے ہیں۔ دل چاہے تو تھوڑی سیر یا اسٹریچ مفید ہے۔',
    doneEyebrow: 'آج مکمل',
    week: 'اس ہفتے',
    weekSummary: '{{planned}} میں سے {{done}} ورزشیں',
  },
};
