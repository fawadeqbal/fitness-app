/** Retention: the forgiving day streak, habit-timed reminders and the weekly summary. */
export const retentionEn = {
  dayStreak: {
    title_one: '{{count}} training day in a row',
    title_other: '{{count}} training days in a row',
    rule: 'Rest days never count against you, and one missed day a week is forgiven.',
    forgiven: 'You missed {{day}}, and that is okay. Your next planned day keeps it going.',
    start: 'Your next workout starts a new run.',
  },
  habit: {
    label: 'Match my usual training time',
    known: 'You usually start around {{usual}}, so the nudge comes at {{time}}.',
    learning: 'After three workouts, the nudge moves to half an hour before your usual time.',
  },
} as const;
