# All-in-One Fitness App: Product Plan

Dec 2, 2026 · Fawad Iqbal · Source: [Claude Doc](https://claude.ai/artifact/6p6EnKa1zuShdGYhCBcupw)

## Vision

Build one app that replaces the five most people juggle (workout log, step counter, calorie tracker, coach, and habit app) and feels like training with a friendly human coach, not filling in spreadsheets.

**One-line pitch:** Your personal coach in your pocket: it shows you every move on a 3D body, tracks everything automatically, and adapts your plan every week.

**Product principles**

- **Show, don't tell.** Every exercise, muscle and meal is visual: animated body, swipeable cards, progress you can see.
- **Human tone.** The coach talks like a person, celebrates wins, and never shames a missed day.
- **Zero-friction logging.** Snap a photo, tap once, or let a wearable do it. Typing is the last resort.
- **Adaptive, not static.** Plans change based on what you actually did, how you slept and how sore you are.
- **Everything connected.** Workouts affect calorie targets, sleep affects intensity, streaks reward all of it.
- **Safe by default.** Beginner-friendly progressions, injury flags, and clear "see a professional" boundaries.

## Target users

Start with motivated beginners: they gain the most from guidance and an interactive body, and they are the largest group that quits other apps within a month.

| Persona | Who they are | What they need | What wins them |
| --- | --- | --- | --- |
| **Ali, the fresh starter** (primary) | 18 to 35, new to the gym, unsure what to do | A clear plan, form guidance, confidence | 3D move demos, "today's workout" in one tap, gentle streaks |
| **Sara, the busy professional** | 25 to 45, 20 to 30 minutes a day, often at home | Short effective sessions, no equipment options | 15-minute plans, smart reminders, calendar fit |
| **Omar, the weight-loss journey** | Any age, goal is losing 5 to 20 kg | Calorie and habit tracking, accountability | Photo meal logging, weekly check-ins, progress photos |
| **Hina, the regular lifter** (later) | Trains 4+ days a week | Detailed logging, progressive overload, PRs | Fast set logging, charts, PR celebrations |

Out of scope for v1: clinical rehab, professional athletes, and medical diet plans.

## Features by pillar

Seven pillars make the app complete; the interactive ideas are what make it feel different from a plain tracker.

### 1. Workouts

- **Interactive 3D body map:** tap a muscle (chest, glutes, core) to see every exercise that trains it. Rotate, zoom, and see front and back.
- **Animated exercise demos:** a 3D model performs each move; the working muscles glow, with tempo and breathing cues.
- **Exercise library:** 500+ moves filtered by muscle, equipment (none, dumbbells, gym, bands), difficulty and space.
- **Guided workout player:** full-screen mode with countdown, rep counter, rest timer, voice coaching and haptic cues. Swipe to swap a move you can't do.
- **Programs:** ready-made plans (Beginner Full Body, 5K Runner, Home Fat Burn, Push/Pull/Legs) plus a custom plan builder with drag-and-drop.
- **Fast logging:** sets, reps, weight with auto-fill from last time, plate calculator, and personal-record detection.
- **Camera form check (v2):** the phone camera counts reps and flags common form issues such as knees caving in a squat.
- **Warm-up and recovery:** auto-generated warm-ups, stretching, mobility and foam-rolling flows.

### 2. Activity and body tracking

- Steps, active minutes, distance and calories from the phone or a wearable.
- **GPS cardio:** run, walk and cycle tracking with a live map, pace and splits.
- Weight, body measurements and body-fat trends with a smoothed trend line so daily noise doesn't discourage people.
- **Progress photos:** side-by-side and slider comparison over time (stored privately).
- **Muscle heat map:** the body model colours muscles by how much you trained them this week, revealing gaps.
- Sleep, resting heart rate and HRV pulled from wearables.

### 3. Nutrition

- **Photo meal logging:** snap your plate; AI estimates foods and portions, you confirm with a tap.
- Barcode scanner and a food database that includes local and regional foods (desi, Middle Eastern, etc.).
- Calorie and macro goals that adjust automatically on training days.
- **Water tracker** with a filling-glass animation and smart reminders.
- Meal plans and recipes matched to goal, budget and diet (halal, vegetarian, high protein).
- Grocery list generated from the meal plan.
- **Ramadan and fasting mode:** shifts meal windows, hydration reminders and workout timing to suit fasting hours.

### 4. AI coach

A chat and voice coach that knows your history and adapts plans. Details in the AI section below.

### 5. Motivation and gamification

Streaks, XP, levels, badges, challenges and an evolving avatar. Details in the gamification section below.

### 6. Mind and recovery

- Daily readiness score from sleep, soreness and mood check-ins.
- Guided breathing, short meditations and sleep wind-down routines.
- Mood and energy journal linked to training, so people see how exercise lifts their mood.

### 7. Social and community

- Friends, shared workouts and friendly leaderboards (opt-in).
- Group challenges ("10,000 steps a day for a week with my office").
- Workout buddy: train live together with synced timers (v2).
- Share cards: auto-designed images of PRs and streaks for social media.

## Onboarding

Onboarding should take under 2 minutes and end with the person doing their first workout, not staring at an empty dashboard.

1. **Welcome:** the coach introduces itself by name with a short animation. "Hi, I'm Max. Let's build your plan together."
2. **Goal pick:** large visual cards: lose fat, build muscle, get fit, feel better, train for an event.
3. **About you:** age, height, weight, sex (optional), with sliders and a body silhouette that updates as you go.
4. **Experience and equipment:** beginner to advanced; home, gym, or both; what equipment you own (tap pictures).
5. **Schedule:** which days and how many minutes; drag onto a weekly calendar.
6. **Limits and focus areas:** tap the 3D body to mark injuries to avoid and muscles you want to focus on.
7. **Food style (optional):** diet type, allergies, fasting.
8. **Connect devices (optional):** Apple Health, Health Connect, Fitbit, Garmin.
9. **Plan reveal:** an animated build of the personal 4-week plan with the reasoning in plain words.
10. **First win:** a 5-minute starter session right now, ending in the first badge and streak day 1.

Every step after 4 is skippable; the coach asks about skipped items later, in context.

## Key screens and user flows

Five bottom tabs keep everything one tap away: Today, Train, Eat, Progress, Coach. Profile, settings and social sit behind the avatar in the top corner.

| Tab | Main screen | What makes it interactive |
| --- | --- | --- |
| **Today** | Daily dashboard: today's workout card, rings for move, eat and drink, readiness score, coach tip | Rings fill with animation; swipe cards to complete or reschedule; a daily check-in emoji slider |
| **Train** | 3D body explorer, programs, exercise library, workout history | Rotate and tap muscles; preview any move in 3D; drag to build custom workouts |
| **Eat** | Meal timeline, macros, water glass, recipes | Camera-first logging; tap to adjust portions with a slider that resizes the plate |
| **Progress** | Charts, body heat map, photos, PRs, badges | Pinch through time ranges; before/after slider; tap any point for details |
| **Coach** | Chat and voice with the AI coach, weekly review | Quick-reply chips, voice mode, plan changes shown as cards you accept or reject |

**Core flows**

1. **Do today's workout:** Today → Start → guided player (demo, timer, voice) → log sets → finish screen with XP, PRs and muscle map → optional share card.
2. **Log a meal:** Eat → camera → AI suggests foods → confirm or adjust → macros update → coach comment if it fits the goal.
3. **Explore a muscle:** Train → tap muscle on the 3D body → list of moves → watch demo → add to a workout.
4. **Weekly check-in:** Sunday notification → coach shows the week's summary → weigh-in and photo (optional) → coach proposes next week's changes → accept.
5. **Missed a day:** the coach reshuffles the week automatically and sends a kind nudge, offering a 10-minute alternative or a streak freeze.

## Gamification and motivation

The goal is consistency, so rewards favour showing up over intensity, and nothing punishes a bad week.

- **XP and levels:** earn XP for workouts, logged meals, water goals and check-ins. Levels unlock avatar gear and new programs.
- **Evolving avatar:** a character whose look gets fitter and more energetic as the person stays consistent. It is the emotional heart of the "human" feel.
- **Streaks with mercy:** weekly streaks (hit 3 of 4 planned days) instead of strict daily ones, plus earnable streak freezes.
- **Badges:** first workout, 7-day streak, 100 km walked, first PR, 30 days of water goals, early bird, and seasonal badges.
- **Challenges:** solo (30-day plank), friends (step battles) and global monthly events with a shared progress bar.
- **Quests:** small daily missions ("Drink 2 glasses before noon", "Try one new exercise") for bonus XP.
- **Celebrations:** confetti, haptics, and a coach voice line on PRs and milestones.
- **Smart reminders:** timed from the person's own habits, never more than 2 a day, and quiet after a skip instead of nagging.

## AI coach

The coach is what makes the app feel human: one named personality that remembers you, explains its reasoning, and adjusts the plan every week.

| Capability | What it does | Phase |
| --- | --- | --- |
| Plan generation | Builds the 4-week plan from onboarding answers, using rules plus an LLM for explanation | MVP |
| Chat Q&A | Answers "What can I do instead of squats?" or "Is this meal OK?" using the person's own data | MVP |
| Weekly adaptation | Adjusts volume, weights and calories from completed workouts, weight trend and readiness | v1 |
| Meal photo analysis | Vision model identifies foods and estimates portions | v1 |
| Voice coaching | Spoken cues during workouts and a hands-free voice chat mode | v1 |
| Personality choice | Pick a style: calm, hype, drill sergeant, data nerd | v1 |
| Camera form check | On-device pose estimation for rep counting and form tips | v2 |
| Proactive insights | "You sleep better on days you walk 8,000+ steps" | v2 |

**Guardrails:** no medical diagnosis; flags chest pain, extreme dieting or rapid weight loss and points to a professional; calorie targets never go below safe minimums; every plan change is shown and can be undone.

**Model choice:** a Claude model such as Claude Sonnet for chat and plan reasoning, with a smaller, faster model (such as Claude Haiku) for quick replies and meal parsing to keep costs low.

## Wearables and integrations

Connect to the phone health platforms first: Apple Health and Android Health Connect cover most wearables through one integration each.

| Integration | Data | Phase |
| --- | --- | --- |
| Apple HealthKit | Steps, workouts, heart rate, sleep, weight | MVP (iOS) |
| Android Health Connect | Steps, workouts, heart rate, sleep, weight | MVP (Android) |
| Apple Watch / Wear OS companion | Live workout player, rep tap, rest timer on the wrist | v1 |
| Fitbit, Garmin, Whoop, Oura APIs | Activity, sleep, HRV, readiness | v1 to v2 |
| Strava | Import and share runs and rides | v1 |
| Smart scales (via Health platforms) | Weight, body fat | MVP |
| Spotify / Apple Music | Workout playlists matched to tempo | v2 |
| Google / Apple Calendar | Schedule workouts into free slots | v2 |
| Open Food Facts + a licensed food database | Barcode and nutrition data | MVP |

## Monetization

Recommend freemium with one Pro subscription: the free tier must be genuinely useful so people stay, and Pro sells the AI coach and adaptive plans, which cost money to run.

| Tier | Includes | Suggested price |
| --- | --- | --- |
| **Free** | Exercise library with 3D demos, 2 starter programs, manual logging, steps, water, basic charts, streaks and badges | Free |
| **Pro** | AI coach chat and voice, adaptive weekly plans, photo meal logging, all programs, advanced charts, progress photos, wearable sync beyond basics | About $7 to $10 a month or $50 to $60 a year, with regional pricing (for example a lower PKR price) |
| **Family / Duo** (later) | Pro for 2 to 5 people with shared challenges | About 1.5x Pro |

**Other revenue (later):** paid premium programs from real trainers (revenue share), corporate wellness plans for offices, and carefully chosen brand challenges. Avoid ads in workouts; they break the coaching feel.

Prices are placeholders for planning and should be tested; a 7-day free Pro trial at the end of onboarding is the standard conversion moment.

## Tech stack

Recommend React Native with Expo for iOS and Android from one codebase, Supabase for the backend, and a Next.js web app later sharing the same TypeScript code.

| Layer | Recommended | Alternative | Why |
| --- | --- | --- | --- |
| Mobile app | React Native + Expo (TypeScript) | Flutter | One codebase for iOS and Android, huge ecosystem, easy over-the-air updates |
| Web app | Next.js + React | Vite + React | Shares types, logic and design tokens with mobile |
| 3D body and animations | Three.js via react-three-fiber (expo-gl), glTF models with skeletal animation | Unity embedded, or pre-rendered video | Real rotate, tap and highlight of muscles |
| UI motion | Reanimated + Lottie / Rive | Moti | Smooth rings, confetti, avatar animation |
| Backend and auth | Supabase (Postgres, Auth, Storage, Edge Functions) | Firebase | SQL suits relational fitness data; row-level security for privacy |
| AI | Claude API (Sonnet for coaching, Haiku for quick tasks and meal photos) | Other LLM providers | Strong reasoning, vision, tool use |
| On-device ML (v2) | MediaPipe / TensorFlow Lite pose detection | Apple Vision | Rep counting and form checks without uploading video |
| Health data | react-native-health (HealthKit), Health Connect library | Terra API (one API for many wearables) | Native access to phone health stores |
| Payments | RevenueCat | Native StoreKit / Play Billing | Handles subscriptions on both stores |
| Notifications | Expo Notifications + scheduled Edge Functions | OneSignal | Smart reminders |
| Analytics and errors | PostHog + Sentry | Amplitude, Crashlytics | Funnels, retention, crash reports |

_(Architecture diagram: app, backend and 3 services. See the source doc.)_

API keys for the AI, payments and food data stay in Edge Functions on the server, never in the app.

## Data model outline

About 15 core tables in Postgres cover the MVP; every user-owned row is protected by row-level security on `user_id`.

| Table | Key fields | Links to |
| --- | --- | --- |
| `users` / `profiles` | name, birth year, height, sex, units, goal, experience, equipment, schedule, coach style | everything |
| `muscles` | name, group, 3D mesh id | exercises |
| `exercises` | name, instructions, equipment, difficulty, animation asset, video, tips | muscles (primary and secondary) |
| `programs` | name, goal, level, weeks, is_premium | program_days |
| `program_days` | week, day, ordered exercises with sets, reps, rest | programs, exercises |
| `user_plans` | active program, start date, adaptations JSON | users, programs |
| `workout_sessions` | started_at, duration, perceived effort, notes, XP earned | users, user_plans |
| `workout_sets` | exercise, set number, reps, weight, duration, is_pr | workout_sessions, exercises |
| `body_metrics` | date, weight, body fat, measurements, photo ref | users |
| `daily_activity` | date, steps, active minutes, calories burned, sleep, resting HR, HRV, source | users |
| `foods` | name, barcode, calories and macros per 100 g, region | meal_items |
| `meals` / `meal_items` | time, meal type, photo, food, grams, calories and macros | users, foods |
| `water_logs` | time, ml | users |
| `checkins` | date, mood, energy, soreness, readiness score | users |
| `coach_messages` | role, content, plan-change proposal, accepted | users |
| `achievements` / `user_achievements` | badge definition; earned_at | users |
| `challenges` / `challenge_members` | type, metric, start, end; progress | users |
| `friendships` | requester, addressee, status | users |
| `subscriptions` | tier, store, renews_at (mirrored from RevenueCat) | users |

## Roadmap

Start with a 2-week clickable prototype, ship the MVP in about 3 months, and add the smart coach, then community, over the following 9 months.

_(Roadmap diagram: 4 phases, 3 gates. See the source doc.)_

The gates are proposed targets: if day-30 retention stays under 20%, fix the first-week experience before adding v1 features. Timings assume one or two developers plus a designer; a solo builder should roughly double them.

## Open decisions and risks

Three choices shape everything else; each has a recommendation so work can start now.

| Decision | Options | Recommendation | Why |
| --- | --- | --- | --- |
| Platform | Web, mobile, or both | **Mobile first (iOS + Android via Expo), web later** | Workouts, step tracking, camera and wearables all live on the phone |
| Build style | Clickable prototype or working app | **Clickable prototype first (1 to 2 weeks), then the working MVP** | Tests the look, the 3D body and the flows cheaply before writing the backend |
| Audience | Yourself, gym beginners, wider public | **Beginners first, designed so it can grow to everyone** | Biggest need for guidance; sharp focus makes the first version better |
| Region and language | Global English or local first | English + Urdu, with regional foods and prayer/fasting-aware scheduling | A real gap in big apps; a clear edge |
| 3D approach | Real-time 3D or pre-rendered video | Real-time 3D for the body map, short pre-rendered clips for exercise demos at first | 500 animated 3D moves is the most expensive asset; start with ~100 |

**Top risks**

- **Content cost:** animated exercise models are expensive. Start with about 100 core moves, license a library, or commission in batches.
- **AI cost and accuracy:** cap free-tier AI use, cache common answers, keep a human-readable reason for every plan change.
- **Health and privacy:** health data needs consent screens, encryption, data export and deletion, and store-policy compliance (Apple and Google health rules, GDPR where relevant).
- **Retention:** most fitness apps lose the majority of users in the first month. The first-week experience and weekly coach check-ins matter more than feature count.
- **Scope creep:** "everything included" is the vision, not v1. The roadmap keeps the first release small.
