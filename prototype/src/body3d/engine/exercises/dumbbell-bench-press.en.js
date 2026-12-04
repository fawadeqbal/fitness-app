// Dumbbell bench press guide copy (English).
export default {
  name: 'Dumbbell bench press',
  pattern: 'Chest, shoulders and arms',
  phases: ['Arms up', 'Lower', 'Bottom', 'Press', 'Top'],
  steps: {
    setup: {
      title: 'Get into position',
      body: 'Sit on the end of the bench with the dumbbells on your thighs. Lie back and bring them up over your chest as you go.',
      cues: ['Head, upper back and bum on the bench', 'Feet flat on the floor', 'Dumbbells over your shoulders, palms toward your feet'],
      checks: ['Wrists straight, stacked over elbows', 'You feel stable, not wobbly'],
    },
    brace: {
      title: 'Set your shoulders',
      body: 'Pull your shoulder blades back and down into the bench, as if tucking them into your back pockets. Keep a small, natural arch.',
      breath: 'Breathe in at the top.',
      cues: ['Shoulder blades squeezed together', 'Chest proud', 'Feet pushing lightly into the floor'],
    },
    down: {
      title: 'Lower to your chest',
      body: 'Lower the dumbbells slowly to the sides of your chest. Your elbows go out about 45 degrees from your body, not straight out to the sides.',
      cues: ['Elbows at about 45°', 'Forearms stay vertical', 'Take 2–3 seconds down'],
      breath: 'Breathe in on the way down.',
    },
    bottom: {
      title: 'Check the bottom',
      body: 'Stop when the dumbbells are level with your chest and you feel a gentle stretch across your chest.',
      checks: ['Dumbbells beside your chest', 'Elbows a little below the bench line', 'Shoulders still pinned back', 'Wrists over elbows'],
    },
    up: {
      title: 'Press up',
      body: 'Press the dumbbells up and slightly together until your arms are straight over your shoulders.',
      cues: ['Push through the heel of your hand', 'Keep the shoulder blades back', 'Don’t bang the dumbbells together'],
      breath: 'Breathe out as you press.',
    },
    mistakes: { title: 'Avoid common mistakes', body: 'Tap one to see it on the body, then the fix.' },
    plan: { title: 'Your first bench sessions', body: 'Dumbbells let each arm work on its own and are easy to drop safely to the sides.' },
  },
  mistakes: {
    arch: { n: 'Lower back arches too much',
      why: 'The ribs flare and the lower back lifts high off the bench, shifting strain onto the spine.',
      fix: 'Keep your bum on the bench and your ribs down. A small natural arch is fine.' },
    head: { n: 'Head lifts off the bench',
      why: 'Lifting your head to watch the weights strains the neck.',
      fix: 'Keep your head on the bench and look up at the ceiling.' },
  },
  plan: {
    rows: { sets: '3', reps: '8–12', tempo: '3 s down, 1 s up', rest: '90 s between sets', often: '2 days a week' },
    easier: ['Lighter dumbbells', 'Push-ups or incline push-ups', 'Floor press: lie on the floor so the elbows stop early'],
    harder: ['Pause 2 seconds at the bottom', 'Incline bench at 30°', 'Slow the way down to 4 seconds'],
    note: 'The barbell bench press and the chest press machine train the same muscles and get their own guides.',
  },
  variants: {
    dumbbells: { kit: 'Dumbbells + bench', n: 'Dumbbell bench press',
      setup: ['A flat bench and a pair of dumbbells', 'Start light: you should finish every set with 2 reps in reserve'],
      note: 'Great at home or in the gym. Each arm has to work on its own, which helps fix imbalances.' },
  },
};
