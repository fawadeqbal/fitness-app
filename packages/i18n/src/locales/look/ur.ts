import type { lookEn } from './en';

type Shape<T> = { readonly [K in keyof T]: T[K] extends string ? string : Shape<T[K]> };

/** تصویری انداز: تصویر والے کارڈ، جسم ٹیب اور آپ کا دن صفحہ۔ */
export const lookUr: Shape<typeof lookEn> = {
  yourDay: {
    open: 'آپ کا دن',
    openHint: 'رِنگز، کھانا، پانی، نیند اور وزن',
    title: 'آپ کا دن',
    subtitle: 'آج کی ہر چیز ایک جگہ۔',
    activity: 'سرگرمی',
    food: 'کھانا اور پانی',
    health: 'صحت',
    more: 'اسٹریک اور جم',
    progress: 'اسٹریک، لیول اور تاریخ',
    gym: 'آپ کا جم',
    goals: 'کھانے کے اہداف',
  },
  today: {
    workoutBadge: 'آج کی ورزش',
    byMuscle: 'پٹھے کے حساب سے ورزش',
    byMuscleSub: 'کسی پٹھے کو چھوئیں اور اس کی ورزشیں دیکھیں',
    popular: 'مقبول ورزشیں',
    seeAll: 'سب دیکھیں',
  },
  train: {
    popular: 'سب سے مقبول',
    search: 'ورزشیں تلاش کریں',
  },
  body: {
    title: 'جسم',
    hint: 'کسی پٹھے کو چھوئیں اور اس کی ورزشیں دیکھیں',
    exercises: 'ورزشیں',
    closePanel: 'بند کریں',
    strength: 'طاقت',
    stretch: 'اسٹریچ',
    kind: 'ورزش کی قسم',
    noneStretch: 'اس حصے کے لیے ابھی کوئی اسٹریچ نہیں۔',
    noneStrength: 'یہاں ابھی آپ کے جم کے مطابق کوئی طاقت کی ورزش نہیں۔',
  },
  eat: {
    heroTitle: 'آپ نے کیا کھایا؟',
    heroBody: 'تلاش کریں، اپنی عام چیزوں میں سے چنیں یا لکھ دیں۔',
    summary: 'دن کا خلاصہ',
    addGlass: 'ایک گلاس پانی شامل کریں',
  },
};
