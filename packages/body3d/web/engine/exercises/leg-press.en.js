// Leg press guide copy (English).
export default {
  name: 'Leg press',
  pattern: 'Legs and hips · machine',
  phases: ['Legs long', 'Lower', 'Bottom', 'Press', 'Lockout'],
  steps: {
    setup: {
      title: 'Set up on the machine',
      body: 'Sit with your back and hips flat on the pads. Put your feet in the middle of the platform, shoulder-width apart.',
      cues: ['Feet mid-platform, shoulder-width, toes slightly out', 'Back and bum flat on the pads', 'Hold the side handles'],
      checks: ['Whole foot on the platform', 'Knees in line with your toes'],
    },
    brace: {
      title: 'Brace and unlock',
      body: 'Press the platform up a little, release the safety handles, and brace your middle before the first rep.',
      breath: 'Breathe in and brace before you lower the sled.',
      cues: ['Release the safety stops only once you’re ready', 'Knees soft, never locked', 'Head back against the pad'],
    },
    down: {
      title: 'Lower with control',
      body: 'Bend your knees and let the platform come toward you slowly until your knees are at about 90 degrees.',
      cues: ['Knees track over your toes', 'Take 2–3 seconds down', 'Stop before your lower back lifts off the pad'],
      breath: 'Hold the brace on the way down.',
    },
    bottom: {
      title: 'Check the bottom',
      body: 'Go as deep as you can while your hips stay down on the seat and your back stays flat on the pad.',
      checks: ['Knees about 90°, or a bit deeper', 'Hips and lower back still on the pads', 'Heels still on the platform', 'Knees in line with your feet'],
    },
    up: {
      title: 'Press the platform away',
      body: 'Push through your whole foot to straighten your legs, stopping just before your knees lock.',
      cues: ['Drive through heels and midfoot', 'Knees stay out', 'Finish with soft knees, not locked'],
      breath: 'Breathe out as you press.',
    },
    mistakes: { title: 'Avoid common mistakes', body: 'Tap one to see it on the body, then the fix.' },
    plan: { title: 'Your first leg press sessions', body: 'A safe way to load your legs heavily with your back supported.' },
  },
  mistakes: {
    tuck: { n: 'Hips roll up off the seat',
      why: 'Going too deep makes the pelvis curl and the lower back lift off the pad, loading the spine.',
      fix: 'Stop a little higher and keep your bum pressed into the seat. Bring the depth down over the weeks.' },
    valgus: { n: 'Knees cave in',
      why: 'The knees fall inward as you press, which stresses the inside of the knee.',
      fix: 'Push your knees out over your toes and use a weight you can control.' },
  },
  plan: {
    rows: { sets: '3', reps: '10–15', tempo: '3 s down, 1 s up', rest: '90 s–2 min between sets', often: '1–2 days a week' },
    easier: ['Lighter weight with a shorter range', 'Feet a little higher on the platform', 'Pause at the top between reps'],
    harder: ['Pause 2 seconds at the bottom', 'Single-leg press', 'Slow the way down to 4 seconds'],
    note: 'No machine at home? Squats and lunges train the same muscles.',
  },
  variants: {
    machine: { kit: '45° machine', n: 'Leg press',
      setup: ['Set the backrest so your knees can reach 90°', 'Load plates evenly on both sides'],
      note: 'Your back is supported, so you can train your legs hard without needing balance.' },
  },
};
