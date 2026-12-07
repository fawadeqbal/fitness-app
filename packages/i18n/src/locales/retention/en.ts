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
  weekly: {
    thisWeek: 'Your week',
    lastWeek: 'Last week',
    planMet: 'You kept your week. That is how habits are built.',
    planMetMore: 'You kept your week, with {{minutes}} more minutes than the week before.',
    onTheBoard: 'Every workout counts, and this week has them on the board.',
    onTheBoardMore: 'Every workout counts: {{minutes}} more minutes than the week before.',
    freshStart: 'A new week is a fresh start. One short session gets it going.',
    workouts_one: '{{count}} of {{planned}} workouts',
    workouts_other: '{{count}} of {{planned}} workouts',
    minutes_one: '{{count}} min',
    minutes_other: '{{count}} min',
    sets_one: '{{count}} set',
    sets_other: '{{count}} sets',
  },
} as const;
