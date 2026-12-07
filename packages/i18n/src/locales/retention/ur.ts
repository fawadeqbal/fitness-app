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
} as const;
