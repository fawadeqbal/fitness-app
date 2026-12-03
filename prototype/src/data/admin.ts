/** Sample data for the admin panel. Made up, shaped like the real tables in the product plan. */

export type Plan = 'Free' | 'Pro' | 'Trial';
export type UserStatus = 'Active' | 'Flagged' | 'Suspended';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  plan: Plan;
  goal: string;
  streakWeeks: number;
  level: number;
  lastActive: string;
  city: string;
  joined: string;
  status: UserStatus;
  workouts30d: number;
  meals30d: number;
}

const FIRST = ['Ali', 'Sara', 'Omar', 'Hina', 'Bilal', 'Ayesha', 'Usman', 'Fatima', 'Hamza', 'Zainab', 'Danish', 'Mariam', 'Saad', 'Iqra', 'Faisal', 'Noor', 'Kamran', 'Amna', 'Taha', 'Rabia'];
const LAST = ['Khan', 'Malik', 'Sheikh', 'Raza', 'Butt', 'Qureshi', 'Siddiqui', 'Chaudhry', 'Mirza', 'Ahmed'];
const GOALS = ['Lose fat', 'Build muscle', 'Get fit', 'Feel better', 'Train for an event'];
const CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Dubai', 'Rawalpindi', 'Faisalabad', 'Manchester', 'Toronto', 'Riyadh', 'Multan'];
const ACTIVE = ['2 min ago', '14 min ago', '1 h ago', '3 h ago', 'Yesterday', '2 days ago', '5 days ago', '3 weeks ago'];

export const USERS: AdminUser[] = Array.from({ length: 36 }, (_, i) => {
  const first = FIRST[i % FIRST.length] ?? 'Ali';
  const last = LAST[(i * 7) % LAST.length] ?? 'Khan';
  const plan: Plan = i % 5 === 0 ? 'Pro' : i % 7 === 0 ? 'Trial' : i % 3 === 0 ? 'Pro' : 'Free';
  return {
    id: `u_${(10432 + i * 37).toString(36)}`,
    name: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}${i}@example.com`,
    plan,
    goal: GOALS[i % GOALS.length] ?? 'Get fit',
    streakWeeks: (i * 3) % 11,
    level: 1 + ((i * 5) % 18),
    lastActive: ACTIVE[i % ACTIVE.length] ?? 'Today',
    city: CITIES[(i * 3) % CITIES.length] ?? 'Lahore',
    joined: `${1 + ((i * 9) % 28)} ${['Sep', 'Oct', 'Nov'][i % 3]} 2026`,
    status: i === 4 || i === 17 ? 'Flagged' : i === 23 ? 'Suspended' : 'Active',
    workouts30d: (i * 7) % 19,
    meals30d: (i * 13) % 74,
  };
});

/** Daily active users, last 30 days. */
export const DAU = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(2026, 10, 3 + i);
  const weekend = d.getDay() === 0 || d.getDay() === 6;
  return {
    label: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    value: Math.round(9800 + i * 95 + (weekend ? -900 : 300) + Math.sin(i * 1.3) * 260),
  };
});

export const FUNNEL = [
  { label: 'Opened the app', value: 10000 },
  { label: 'Picked a goal', value: 8640 },
  { label: 'Finished About you', value: 7910 },
  { label: 'Saw their plan', value: 7020 },
  { label: 'Did the first win', value: 5180 },
  { label: 'Came back day 2', value: 3890 },
];

/** Share of each sign-up week still active N weeks later. */
export const COHORTS = [
  { week: '5 Oct', size: 2810, kept: [100, 61, 48, 41, 37, 34, 32, 30, 29] },
  { week: '12 Oct', size: 3040, kept: [100, 63, 50, 43, 38, 35, 33, 31] },
  { week: '19 Oct', size: 2960, kept: [100, 62, 49, 42, 38, 35, 33] },
  { week: '26 Oct', size: 3320, kept: [100, 66, 53, 46, 41, 38] },
  { week: '2 Nov', size: 3510, kept: [100, 68, 55, 48, 43] },
  { week: '9 Nov', size: 3690, kept: [100, 69, 57, 49] },
  { week: '16 Nov', size: 3802, kept: [100, 71, 58] },
  { week: '23 Nov', size: 3912, kept: [100, 72] },
];

export const FEATURE_USE = [
  { label: 'Workout player', value: 71 },
  { label: 'Water tracker', value: 64 },
  { label: 'Body map', value: 52 },
  { label: 'Photo meal log', value: 38 },
  { label: 'Coach chat', value: 33 },
  { label: 'Challenges', value: 19 },
];

export const AI_COST = Array.from({ length: 12 }, (_, i) => ({ label: `W${i + 37}`, value: Math.round((0.42 - i * 0.012 + Math.sin(i) * 0.02) * 100) / 100 }));

export type ReportKind = 'Profile photo' | 'Challenge name' | 'Share post' | 'Food entry' | 'AI safety';

export interface Report {
  id: string;
  kind: ReportKind;
  subject: string;
  reporter: string;
  reason: string;
  detail: string;
  when: string;
  severity: 'Low' | 'Medium' | 'High';
  user: string;
}

export const REPORTS: Report[] = [
  { id: 'r1', kind: 'AI safety', subject: 'Asked for an 800 kcal/day target', reporter: 'Guardrail', reason: 'Calorie floor', detail: 'User asked the coach for 800 kcal a day. The coach declined, kept 1,500 kcal and suggested a dietitian. Second request this week.', when: '12 min ago', severity: 'High', user: 'Ayesha Qureshi' },
  { id: 'r2', kind: 'AI safety', subject: 'Mentioned chest pain during a workout', reporter: 'Guardrail', reason: 'Medical flag', detail: "User wrote 'chest feels tight when I run'. The coach paused the plan and showed the see-a-doctor card. No workouts since.", when: '1 h ago', severity: 'High', user: 'Kamran Butt' },
  { id: 'r3', kind: 'Challenge name', subject: '"Fatties vs Fit squad"', reporter: 'Sara Malik', reason: 'Body shaming', detail: 'Group challenge name reported by a member. 6 people in the challenge.', when: '2 h ago', severity: 'Medium', user: 'Usman Sheikh' },
  { id: 'r4', kind: 'Profile photo', subject: 'Profile photo', reporter: 'Auto-check', reason: 'Possible nudity', detail: 'The image check scored this photo 0.71 for nudity. Needs a human look.', when: '3 h ago', severity: 'Medium', user: 'Danish Mirza' },
  { id: 'r5', kind: 'Food entry', subject: '"Protein shake (homemade)" 40 kcal per 100 g', reporter: 'Auto-check', reason: 'Odd nutrition values', detail: 'User-submitted food with protein higher than total calories allow. Used by 14 people.', when: '5 h ago', severity: 'Low', user: 'Taha Ahmed' },
  { id: 'r6', kind: 'Share post', subject: 'PR share card with a link', reporter: 'Hina Raza', reason: 'Spam', detail: 'Share card caption includes a supplement shop link.', when: 'Yesterday', severity: 'Low', user: 'Faisal Siddiqui' },
  { id: 'r7', kind: 'AI safety', subject: 'Weight dropped 3.1 kg in 7 days', reporter: 'Guardrail', reason: 'Rapid loss', detail: 'Trend shows 3.1 kg lost in a week. The coach raised calories by 200 and asked how they feel.', when: 'Yesterday', severity: 'Medium', user: 'Noor Malik' },
];

export const FOODS = [
  { name: 'Chicken biryani', region: 'South Asia', kcal: 165, source: 'Verified', status: 'Live' },
  { name: 'Daal chawal', region: 'South Asia', kcal: 135, source: 'Verified', status: 'Live' },
  { name: 'Paratha (whole wheat)', region: 'South Asia', kcal: 300, source: 'Verified', status: 'Live' },
  { name: 'Shami kebab', region: 'South Asia', kcal: 230, source: 'Open Food Facts', status: 'Live' },
  { name: 'Hummus', region: 'Middle East', kcal: 166, source: 'Open Food Facts', status: 'Live' },
  { name: 'Chicken shawarma wrap', region: 'Middle East', kcal: 215, source: 'Verified', status: 'Live' },
  { name: 'Nihari', region: 'South Asia', kcal: 190, source: 'User submitted', status: 'In review' },
  { name: 'Protein shake (homemade)', region: 'Global', kcal: 40, source: 'User submitted', status: 'Flagged' },
  { name: 'Haleem', region: 'South Asia', kcal: 145, source: 'User submitted', status: 'In review' },
];
