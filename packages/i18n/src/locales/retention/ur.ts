/** Retention: the forgiving day streak, habit-timed reminders and the weekly summary. */
export const retentionUr = {
  dayStreak: {
    title_one: 'لگاتار {{count}} ٹریننگ دن',
    title_other: 'لگاتار {{count}} ٹریننگ دن',
    rule: 'آرام کے دن کبھی شمار نہیں ہوتے، اور ہفتے میں ایک چھوٹا ہوا دن معاف ہے۔',
    forgiven: 'آپ سے {{day}} چھوٹ گیا، کوئی بات نہیں۔ اگلا منصوبہ بند دن اسے جاری رکھے گا۔',
    start: 'آپ کی اگلی ورزش ایک نیا سلسلہ شروع کرے گی۔',
  },
  habit: {
    label: 'میرے معمول کے ٹریننگ وقت کے مطابق',
    known: 'آپ عموماً {{usual}} کے قریب شروع کرتے ہیں، اس لیے یاد دہانی {{time}} پر آئے گی۔',
    learning: 'تین ورزشوں کے بعد یاد دہانی آپ کے معمول کے وقت سے آدھا گھنٹہ پہلے آئے گی۔',
  },
  weekly: {
    thisWeek: 'آپ کا ہفتہ',
    lastWeek: 'پچھلا ہفتہ',
    planMet: 'آپ نے اپنا ہفتہ پورا کیا۔ عادتیں ایسے ہی بنتی ہیں۔',
    planMetMore: 'آپ نے اپنا ہفتہ پورا کیا، پچھلے ہفتے سے {{minutes}} منٹ زیادہ۔',
    onTheBoard: 'ہر ورزش شمار ہوتی ہے، اور اس ہفتے کی ورزشیں درج ہیں۔',
    onTheBoardMore: 'ہر ورزش شمار ہوتی ہے: پچھلے ہفتے سے {{minutes}} منٹ زیادہ۔',
    freshStart: 'نیا ہفتہ نئی شروعات ہے۔ ایک چھوٹا سیشن اسے شروع کر دے گا۔',
    workouts_one: '{{planned}} میں سے {{count}} ورزش',
    workouts_other: '{{planned}} میں سے {{count}} ورزشیں',
    minutes_one: '{{count}} منٹ',
    minutes_other: '{{count}} منٹ',
    sets_one: '{{count}} سیٹ',
    sets_other: '{{count}} سیٹ',
  },
} as const;
