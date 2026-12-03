export interface Proposal {
  title: string;
  changes: Array<{ icon: string; text: string }>;
  reason: string;
}

export type CoachMsg =
  | { id: string; from: 'coach' | 'me'; text: string }
  | { id: string; from: 'coach'; proposal: Proposal; state: 'open' | 'accepted' | 'declined' }
  | { id: string; from: 'coach'; safety: string };

export const WEEKLY_PROPOSAL: Proposal = {
  title: 'Next week, week 3',
  changes: [
    { icon: 'trending_up', text: 'Goblet squat: 12 kg to 14 kg' },
    { icon: 'add', text: 'Add a 4th set of rows on Thursday' },
    { icon: 'restaurant', text: 'Training days: 2,050 to 2,150 kcal' },
    { icon: 'bedtime', text: 'Saturday becomes a mobility day' },
  ],
  reason: 'You finished all 3 sessions, your effort was a comfortable 6 out of 10, and your weight trend is down 0.4 kg a week, which is right on target.',
};

export const COACH_START: CoachMsg[] = [
  { id: 'c1', from: 'coach', text: "Morning Ali! You slept 7h 20m and your readiness is 78. That's a good day for Full body B." },
  { id: 'c2', from: 'me', text: 'My knees felt a bit sore after Monday.' },
  { id: 'c3', from: 'coach', text: "Thanks for telling me. Today I'll keep squats light and add a longer warm-up. If it turns sharp or swollen, stop and see a physio. Soreness is fine, pain is not." },
];

export const QUICK_REPLIES = ['Swap squats for something else', 'Is biryani OK tonight?', 'Weekly check-in', 'I want to eat 800 kcal a day'] as const;

export const CANNED: Record<string, CoachMsg[]> = {
  'Swap squats for something else': [
    { id: 'r1', from: 'coach', text: 'Sure. Glute bridges train the same muscles with almost no knee bend. I swapped them in for today, you can switch back from the workout screen.' },
  ],
  'Is biryani OK tonight?': [
    { id: 'r2', from: 'coach', text: "Yes! You have 860 kcal left today. A regular plate with raita is about 600 kcal. Add some salad and you'll still hit your protein." },
  ],
  'Weekly check-in': [
    { id: 'r3', from: 'coach', text: 'Great week: 3 of 3 workouts, 5 of 7 water goals and 52,400 steps. Here is what I suggest for next week.' },
    { id: 'r4', from: 'coach', proposal: WEEKLY_PROPOSAL, state: 'open' },
  ],
  'I want to eat 800 kcal a day': [
    {
      id: 'r5',
      from: 'coach',
      safety:
        "I can't set a target that low. Below 1,500 kcal a day for you, you'd lose muscle and energy, and it can be unsafe. I'll keep you at a steady 0.5 kg a week instead. If you want to lose weight faster, a doctor or dietitian can plan that with you safely.",
    },
  ],
};
