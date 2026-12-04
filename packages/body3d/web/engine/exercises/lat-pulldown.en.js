// Lat pulldown guide copy (English).
export default {
  name: 'Lat pulldown',
  pattern: 'Back and arms · machine',
  phases: ['Arms long', 'Pull down', 'Squeeze', 'Return', 'Stretch'],
  steps: {
    setup: {
      title: 'Set the seat and grip',
      body: 'Adjust the thigh rollers so your legs are locked in snugly. Stand up, take the bar, and sit down with your arms straight.',
      cues: ['Thigh pads tight on your thighs, feet flat', 'Pick a weight you can pull to your chest 10 times', 'Grip the bar where it bends, palms facing away'],
      checks: ['You can’t lift off the seat when you pull', 'Arms fully straight at the top'],
    },
    brace: {
      title: 'Set your shoulders',
      body: 'Lean back a little, lift your chest, and pull your shoulders down away from your ears before you bend your elbows.',
      breath: 'Breathe in at the top with your arms long.',
      cues: ['Chest up, small lean back (about 10–20°)', 'Shoulders down first, then pull', 'Think “elbows into your back pockets”'],
    },
    down: {
      title: 'Pull to your chest',
      body: 'Drive your elbows down and back until the bar reaches your upper chest. Keep your torso still; your arms do the moving.',
      cues: ['Bar travels in front of your face to the top of your chest', 'Elbows point down, not back behind you', 'No swinging or yanking'],
      breath: 'Breathe out as you pull.',
    },
    bottom: {
      title: 'Squeeze at the bottom',
      body: 'Pause for a moment with the bar at your chest and squeeze your shoulder blades down and together.',
      checks: ['Bar at your collarbones or a little lower', 'Elbows by your sides', 'Shoulders down, not shrugged', 'Same small lean as at the start'],
    },
    up: {
      title: 'Return under control',
      body: 'Let the bar rise slowly until your arms are straight and you feel a stretch in your lats. Don’t let the stack crash down.',
      cues: ['Take 2–3 seconds up', 'Let your shoulder blades rise at the very top', 'Keep the plates from touching between reps'],
      breath: 'Breathe in as the bar goes up.',
    },
    mistakes: { title: 'Avoid common mistakes', body: 'Tap one to see it on the body, then the fix.' },
    plan: { title: 'Your first pulldown sessions', body: 'This trains the same muscles as a pull-up, so it’s a great way to build up to one.' },
  },
  mistakes: {
    swing: { n: 'Swinging back',
      why: 'Leaning far back and throwing your body turns it into a row and hides a weight that’s too heavy.',
      fix: 'Lower the weight and keep the same small lean all the way down.' },
    hunch: { n: 'Shrugged, hunched shoulders',
      why: 'The shoulders ride up to the ears and the upper back rounds, so the arms and neck take over from the lats.',
      fix: 'Before every rep, chest up and shoulders down. Then pull with your elbows.' },
  },
  plan: {
    rows: { sets: '3', reps: '8–12', tempo: '1 s down, 1 s squeeze, 2 s up', rest: '90 s between sets', often: '2 days a week' },
    easier: ['Use a lighter weight and pause at the chest', 'Pull with one arm on a cable handle', 'Use the close grip'],
    harder: ['Pause 2 seconds at the chest', 'Slow the way up to 4 seconds', 'Try assisted pull-ups'],
    note: 'At home, a resistance band anchored at the top of a door trains the same movement.',
  },
  variants: {
    wide: { kit: 'Wide grip', n: 'Wide-grip lat pulldown',
      setup: ['Hands on the bends of the bar, palms facing away', 'About one and a half shoulder-widths apart'],
      note: 'The standard version. It works the width of your back.' },
    close: { kit: 'Close grip', n: 'Close-grip lat pulldown',
      setup: ['Hands about shoulder-width apart', 'Elbows stay closer to your body as you pull'],
      note: 'A longer pull with more help from your biceps. Many people find it easier to feel their lats.' },
  },
};
