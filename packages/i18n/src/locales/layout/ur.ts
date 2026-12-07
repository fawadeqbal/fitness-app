import type { TranslationShape } from '../../types';

/** Urdu section titles and shared labels for Today and Progress. */
export const layoutUr: TranslationShape['layout'] = {
  today: {
    glance: 'آج ایک نظر میں',
    body: 'آج آپ کا جسم',
    bodySource: 'ہیلتھ کنیکٹ سے',
    seeHistory: 'تاریخ دیکھیں',
    feel: 'آپ کیسا محسوس کر رہے ہیں؟',
    week: 'یہ ہفتہ',
    shortcuts: 'فوری راستے',
    challengesBody: 'کسی میں شامل ہوں یا اپنی پیش رفت دیکھیں',
    questsMeta: '{{total}} میں سے {{done}} مکمل',
  },
  progress: {
    rangeLabel: 'صحت کی تاریخ کے لیے مدت',
    ranges: { week: 'ہفتہ', month: 'مہینہ', quarter: '3 مہینے' },
    training: 'ورزش',
    trainingSub: 'یہ ہفتہ پچھلے ہفتے کے مقابلے میں',
    trainingNewWeek: 'نیا ہفتہ شروع ہو گیا ہے۔ پچھلا ہفتہ ہر عدد کے نیچے ہے۔',
    body: 'جسم',
    muscles: 'پٹھے',
    bests: 'ذاتی ریکارڈ',
  },
  train: {
    thisWeek: 'یہ ہفتہ',
    workoutsOf: '{{planned}} میں سے {{done}}',
    toGo_one: 'اس ہفتے {{count}} باقی',
    toGo_other: 'اس ہفتے {{count}} باقی',
    allDone: 'ہفتہ مکمل۔ بہت خوب!',
    moves_one: '{{count}} ورزش',
    moves_other: '{{count}} ورزشیں',
    byMuscle: 'پٹھوں کے حساب سے ورزش',
    byMuscleSub: 'کسی پٹھے کو چھوئیں یا حصہ چنیں',
  },
  eat: {
    mealsMeta_one: '{{count}} چیز',
    mealsMeta_other: '{{count}} چیزیں',
  },
  charts: {
    goal: 'ہدف {{value}}',
  },
  noDataFor: 'ابھی کوئی ڈیٹا نہیں: {{list}}',
  health: {
    steps: 'قدم',
    sleep: 'نیند',
    weight: 'وزن',
    stepsGoal: 'ہدف {{goal}}',
    lastNight: 'پچھلی رات',
    latest: 'تازہ ترین وزن',
    hoursUnit: 'گھنٹے',
    minutesUnit: 'منٹ',
  },
};
