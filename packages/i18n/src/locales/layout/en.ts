/** Section titles and shared labels for the organised Today and Progress screens. */
export const layoutEn = {
  today: {
    glance: 'Today at a glance',
    body: 'Your body today',
    bodySource: 'From Health Connect',
    seeHistory: 'See history',
    feel: 'How do you feel?',
    week: 'This week',
    shortcuts: 'Shortcuts',
    challengesBody: 'Join one or see how you are doing',
    questsMeta: '{{done}} of {{total}} done',
  },
  progress: {
    rangeLabel: 'Time range for Progress',
    ranges: { week: 'Week', month: 'Month', quarter: '3 months' },
    training: 'Training',
    trainingSub: 'This week compared with last week',
    body: 'Body',
    muscles: 'Muscles',
    bests: 'Personal bests',
  },
  train: {
    byMuscle: 'Train by muscle',
    byMuscleSub: 'Tap a muscle or pick an area',
  },
  eat: {
    mealsMeta_one: '{{count}} item',
    mealsMeta_other: '{{count}} items',
  },
  charts: {
    goal: 'Goal {{value}}',
  },
  noDataFor: 'No data yet: {{list}}',
  health: {
    steps: 'Steps',
    sleep: 'Sleep',
    weight: 'Weight',
    stepsGoal: 'Goal {{goal}}',
    lastNight: 'Last night',
    latest: 'Latest weigh-in',
    hoursUnit: 'h',
    minutesUnit: 'min',
  },
} as const;
