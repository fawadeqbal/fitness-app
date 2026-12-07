/** Progressive overload in the player and per-exercise history, records and charts. */
export const strengthEn = {
  overload: {
    title: "Today's target",
    addWeight: 'You hit every set last time. Try {{weight}} {{unit}} × {{value}} today.',
    addReps: 'You hit every set last time. Try {{value}} reps today.',
    addTime: 'You held every set last time. Try {{value}} s today.',
    repeatWeight:
      'Nearly there. Stay at {{weight}} {{unit}} and aim for {{value}} reps on every set.',
    repeatReps: 'Nearly there. Aim for {{value}} reps on every set again.',
    repeatTime: 'Nearly there. Aim for {{value}} s on every hold again.',
    deload:
      'Two tough sessions at this weight. Drop to {{weight}} {{unit}} × {{value}} and build back up.',
    lastWeight: 'Last time: {{sets}} × {{value}} at {{weight}} {{unit}}',
    lastReps: 'Last time: {{sets}} × {{value}} reps',
    lastTime: 'Last time: {{sets}} × {{value}} s',
    use: 'Use this target',
    applied: 'On the steppers',
  },
  history: {
    title: 'Your history',
    empty: 'Log this exercise once and your records and progress show up here.',
    loadError: "We couldn't load your history.",
    records: {
      bestSet: 'Best set',
      oneRepMax: 'Est. 1-rep max',
      volume: 'Best session volume',
      topReps: 'Most reps in a set',
      topSeconds: 'Longest hold',
    },
    oneRepMaxHint: 'Estimated from your best set (Epley). Never test a true max without a spotter.',
    chart: {
      oneRepMax: 'Estimated 1-rep max',
      reps: 'Most reps per session',
      seconds: 'Longest hold per session',
      a11y: '{{metric}} over {{count}} sessions: from {{from}} to {{to}}',
      few: 'Two sessions draw a line. Keep going!',
    },
    recent: 'Recent sessions',
    sets_one: '{{count}} set',
    sets_other: '{{count}} sets',
    open: 'Opens this exercise and your history with it',
  },
} as const;
