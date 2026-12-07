import type { strengthEn } from './en';

type Shape<T> = { readonly [K in keyof T]: T[K] extends string ? string : Shape<T[K]> };

/** Progressive overload, records and history charts in Urdu. */
export const strengthUr: Shape<typeof strengthEn> = {
  overload: {
    title: 'آج کا ہدف',
    addWeight: 'پچھلی بار آپ نے ہر سیٹ پورا کیا۔ آج {{weight}} {{unit}} × {{value}} آزمائیں۔',
    addReps: 'پچھلی بار آپ نے ہر سیٹ پورا کیا۔ آج {{value}} ریپس آزمائیں۔',
    addTime: 'پچھلی بار آپ نے ہر سیٹ پورا کیا۔ آج {{value}} سیکنڈ آزمائیں۔',
    repeatWeight:
      'تقریباً ہو گیا۔ {{weight}} {{unit}} پر رہیں اور ہر سیٹ میں {{value}} ریپس کا ہدف رکھیں۔',
    repeatReps: 'تقریباً ہو گیا۔ ہر سیٹ میں دوبارہ {{value}} ریپس کا ہدف رکھیں۔',
    repeatTime: 'تقریباً ہو گیا۔ ہر بار دوبارہ {{value}} سیکنڈ کا ہدف رکھیں۔',
    deload: 'اس وزن پر دو مشکل سیشن۔ {{weight}} {{unit}} × {{value}} پر آئیں اور دوبارہ بڑھیں۔',
    lastWeight: 'پچھلی بار: {{sets}} × {{value}}، {{weight}} {{unit}}',
    lastReps: 'پچھلی بار: {{sets}} × {{value}} ریپس',
    lastTime: 'پچھلی بار: {{sets}} × {{value}} سیکنڈ',
    use: 'یہ ہدف لگائیں',
    applied: 'ہدف لگ گیا',
  },
  history: {
    title: 'آپ کی تاریخ',
    empty: 'یہ ورزش ایک بار لاگ کریں، آپ کے ریکارڈ اور پیش رفت یہاں نظر آئیں گے۔',
    loadError: 'ہم آپ کی تاریخ نہیں کھول سکے۔',
    records: {
      bestSet: 'بہترین سیٹ',
      oneRepMax: 'اندازاً 1 ریپ میکس',
      volume: 'بہترین سیشن والیوم',
      topReps: 'ایک سیٹ میں سب سے زیادہ ریپس',
      topSeconds: 'سب سے لمبی ہولڈ',
    },
    oneRepMaxHint: 'آپ کے بہترین سیٹ سے اندازہ (Epley)۔ اصل میکس کبھی اسپاٹر کے بغیر نہ آزمائیں۔',
    chart: {
      oneRepMax: 'اندازاً 1 ریپ میکس',
      reps: 'ہر سیشن میں سب سے زیادہ ریپس',
      seconds: 'ہر سیشن میں سب سے لمبی ہولڈ',
      a11y: '{{count}} سیشنز میں {{metric}}: {{from}} سے {{to}} تک',
      few: 'دو سیشن ہوں تو لکیر بنتی ہے۔ جاری رکھیں!',
    },
    recent: 'حالیہ سیشن',
    sets_one: '{{count}} سیٹ',
    sets_other: '{{count}} سیٹ',
    open: 'یہ ورزش اور اس کی تاریخ کھولتا ہے',
  },
};
