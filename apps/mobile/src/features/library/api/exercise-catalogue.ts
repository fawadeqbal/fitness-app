import type { LibraryExercise } from '@fitness/core';

/**
 * Bundled starter library: works offline and before any admin content exists.
 * Ids match the plan catalogue and `workout_sets.exercise_id`, so logged sets map to muscles.
 */
const t = (en: string, ur: string) => ({ en, ur });

export const EXERCISE_CATALOGUE: readonly LibraryExercise[] = [
  {
    id: 'goblet-squat',
    name: t('Goblet squat', 'گوبلٹ اسکواٹ'),
    tip: t('Keep your knees in line with your toes.', 'گھٹنے پنجوں کی سیدھ میں رکھیں۔'),
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['abs', 'hamstrings'],
    equipment: 'dumbbells',
    level: 'beginner',
    steps: [
      t(
        'Hold one dumbbell at your chest, feet shoulder-width apart.',
        'ایک ڈمبل سینے کے پاس پکڑیں، پاؤں کندھوں جتنے کھلے۔',
      ),
      t(
        'Sit back and down until your thighs are level with the floor.',
        'پیچھے اور نیچے بیٹھیں یہاں تک کہ رانیں زمین کے متوازی ہوں۔',
      ),
      t('Drive through your whole foot to stand tall.', 'پورے پاؤں سے زور لگا کر سیدھے کھڑے ہوں۔'),
    ],
  },
  {
    id: 'bodyweight-squat',
    name: t('Bodyweight squat', 'باڈی ویٹ اسکواٹ'),
    tip: t(
      'Breathe in on the way down, out on the way up.',
      'نیچے جاتے سانس لیں، اوپر آتے چھوڑیں۔',
    ),
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings'],
    equipment: 'none',
    level: 'beginner',
    steps: [
      t(
        'Stand with feet shoulder-width apart, arms forward.',
        'پاؤں کندھوں جتنے کھول کر کھڑے ہوں، بازو آگے۔',
      ),
      t('Push your hips back and bend your knees.', 'کولہے پیچھے کریں اور گھٹنے موڑیں۔'),
      t('Stand up and squeeze your glutes at the top.', 'کھڑے ہوں اور اوپر کولہے کسیں۔'),
    ],
  },
  {
    id: 'push-up',
    name: t('Push-up', 'پُش اپ'),
    tip: t(
      'Too hard? Put your knees down or hands on a bench.',
      'مشکل لگے؟ گھٹنے زمین پر یا ہاتھ بینچ پر رکھیں۔',
    ),
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'shoulders', 'abs'],
    equipment: 'none',
    level: 'beginner',
    steps: [
      t(
        'Hands under your shoulders, body in a straight line.',
        'ہاتھ کندھوں کے نیچے، جسم سیدھی لکیر میں۔',
      ),
      t('Lower your chest to just above the floor.', 'سینہ زمین کے بالکل قریب تک نیچے لائیں۔'),
      t(
        'Press back up without letting your hips sag.',
        'کولہے ڈھیلے چھوڑے بغیر واپس اوپر دھکیلیں۔',
      ),
    ],
  },
  {
    id: 'db-bench',
    name: t('Dumbbell bench press', 'ڈمبل بینچ پریس'),
    tip: t('Keep your shoulder blades pinched together.', 'کندھوں کی ہڈیاں آپس میں کسی رکھیں۔'),
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'shoulders'],
    equipment: 'dumbbells',
    level: 'intermediate',
    steps: [
      t('Lie on a bench with a dumbbell in each hand.', 'ہر ہاتھ میں ڈمبل لے کر بینچ پر لیٹیں۔'),
      t('Lower them to the sides of your chest.', 'انہیں سینے کے دونوں طرف نیچے لائیں۔'),
      t('Press up until your arms are straight.', 'بازو سیدھے ہونے تک اوپر دھکیلیں۔'),
    ],
  },
  {
    id: 'db-row',
    name: t('One-arm dumbbell row', 'ایک بازو ڈمبل رو'),
    tip: t('Lead with your elbow, not your hand.', 'ہاتھ کے بجائے کہنی سے کھینچیں۔'),
    primaryMuscles: ['lats'],
    secondaryMuscles: ['biceps', 'traps'],
    equipment: 'dumbbells',
    level: 'beginner',
    steps: [
      t('One hand and knee on a bench, back flat.', 'ایک ہاتھ اور گھٹنا بینچ پر، کمر سیدھی۔'),
      t('Pull the dumbbell to your hip.', 'ڈمبل کو کولہے کی طرف کھینچیں۔'),
      t('Lower it slowly until your arm is straight.', 'بازو سیدھا ہونے تک آہستہ نیچے لائیں۔'),
    ],
  },
  {
    id: 'glute-bridge',
    name: t('Glute bridge', 'گلوٹ برج'),
    tip: t('Push through your heels.', 'ایڑیوں سے زور لگائیں۔'),
    primaryMuscles: ['glutes'],
    secondaryMuscles: ['hamstrings', 'lowerBack'],
    equipment: 'none',
    level: 'beginner',
    steps: [
      t('Lie on your back, knees bent, feet flat.', 'کمر کے بل لیٹیں، گھٹنے مڑے، پاؤں زمین پر۔'),
      t(
        'Lift your hips until your body is a straight line.',
        'کولہے اٹھائیں یہاں تک کہ جسم سیدھی لکیر بن جائے۔',
      ),
      t('Pause, then lower with control.', 'رکیں، پھر قابو سے نیچے آئیں۔'),
    ],
  },
  {
    id: 'rdl',
    name: t('Romanian deadlift', 'رومانین ڈیڈ لفٹ'),
    tip: t('Keep the weights close to your legs.', 'وزن ٹانگوں کے قریب رکھیں۔'),
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['lowerBack', 'forearms'],
    equipment: 'dumbbells',
    level: 'intermediate',
    steps: [
      t(
        'Stand tall holding dumbbells in front of your thighs.',
        'رانوں کے سامنے ڈمبل پکڑ کر سیدھے کھڑے ہوں۔',
      ),
      t('Hinge at the hips with a soft bend in the knees.', 'گھٹنے ہلکے موڑ کر کولہوں سے جھکیں۔'),
      t('Stand up by squeezing your glutes.', 'کولہے کس کر سیدھے کھڑے ہوں۔'),
    ],
  },
  {
    id: 'plank',
    name: t('Plank', 'پلینک'),
    tip: t(
      'Squeeze your glutes to protect your lower back.',
      'کمر کے نچلے حصے کی حفاظت کے لیے کولہے کسیں۔',
    ),
    primaryMuscles: ['abs'],
    secondaryMuscles: ['shoulders', 'obliques'],
    equipment: 'none',
    level: 'beginner',
    steps: [
      t('Forearms on the floor, elbows under shoulders.', 'کہنیاں کندھوں کے نیچے، بازو زمین پر۔'),
      t('Lift your body into a straight line.', 'جسم کو سیدھی لکیر میں اٹھائیں۔'),
      t('Hold and breathe steadily.', 'رکے رہیں اور آرام سے سانس لیں۔'),
    ],
  },
  {
    id: 'shoulder-press',
    name: t('Seated shoulder press', 'بیٹھ کر شولڈر پریس'),
    tip: t('Do not arch your lower back.', 'کمر کا نچلا حصہ نہ موڑیں۔'),
    primaryMuscles: ['shoulders'],
    secondaryMuscles: ['triceps', 'traps'],
    equipment: 'dumbbells',
    level: 'beginner',
    steps: [
      t(
        'Sit tall with dumbbells at shoulder height.',
        'ڈمبل کندھوں کی اونچائی پر رکھ کر سیدھے بیٹھیں۔',
      ),
      t('Press up until your arms are straight.', 'بازو سیدھے ہونے تک اوپر دھکیلیں۔'),
      t('Lower slowly back to your shoulders.', 'آہستہ سے واپس کندھوں تک لائیں۔'),
    ],
  },
  {
    id: 'bicep-curl',
    name: t('Bicep curl', 'بائسیپ کرل'),
    tip: t('Keep your elbows by your sides.', 'کہنیاں پہلوؤں کے ساتھ رکھیں۔'),
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    equipment: 'dumbbells',
    level: 'beginner',
    steps: [
      t(
        'Stand with dumbbells at your sides, palms forward.',
        'ڈمبل پہلوؤں میں، ہتھیلیاں آگے کی طرف۔',
      ),
      t('Curl the weights up to your shoulders.', 'وزن کو کندھوں تک موڑ کر اٹھائیں۔'),
      t('Lower them slowly.', 'آہستہ سے نیچے لائیں۔'),
    ],
  },
  {
    id: 'tricep-dip',
    name: t('Bench dip', 'بینچ ڈِپ'),
    tip: t('Keep your back close to the bench.', 'کمر بینچ کے قریب رکھیں۔'),
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['chest', 'shoulders'],
    equipment: 'none',
    level: 'beginner',
    steps: [
      t('Hands on a bench behind you, legs out.', 'ہاتھ پیچھے بینچ پر، ٹانگیں آگے۔'),
      t('Bend your elbows to lower your body.', 'کہنیاں موڑ کر جسم نیچے لائیں۔'),
      t('Press back up.', 'واپس اوپر دھکیلیں۔'),
    ],
  },
  {
    id: 'lat-pulldown',
    name: t('Lat pulldown', 'لیٹ پل ڈاؤن'),
    tip: t('Lean back slightly and keep your chest up.', 'تھوڑا پیچھے جھکیں اور سینہ اوپر رکھیں۔'),
    primaryMuscles: ['lats'],
    secondaryMuscles: ['biceps', 'traps'],
    equipment: 'gym',
    level: 'beginner',
    steps: [
      t('Grip the bar wider than your shoulders.', 'بار کو کندھوں سے زیادہ چوڑا پکڑیں۔'),
      t('Pull it to your upper chest.', 'اسے سینے کے اوپری حصے تک کھینچیں۔'),
      t('Let it rise slowly.', 'آہستہ سے اوپر جانے دیں۔'),
    ],
  },
  {
    id: 'calf-raise',
    name: t('Standing calf raise', 'کھڑے ہو کر کاف ریز'),
    tip: t('Pause at the top for a second.', 'اوپر ایک سیکنڈ رکیں۔'),
    primaryMuscles: ['calves'],
    secondaryMuscles: [],
    equipment: 'none',
    level: 'beginner',
    steps: [
      t('Stand on the edge of a step.', 'سیڑھی کے کنارے پر کھڑے ہوں۔'),
      t('Rise onto your toes.', 'پنجوں کے بل اوپر اٹھیں۔'),
      t('Lower your heels below the step.', 'ایڑیاں سیڑھی سے نیچے لائیں۔'),
    ],
  },
  {
    id: 'russian-twist',
    name: t('Russian twist', 'رشین ٹوئسٹ'),
    tip: t('Move from your ribs, not your arms.', 'بازوؤں سے نہیں، پسلیوں سے گھومیں۔'),
    primaryMuscles: ['obliques'],
    secondaryMuscles: ['abs'],
    equipment: 'none',
    level: 'intermediate',
    steps: [
      t('Sit with knees bent, lean back slightly.', 'گھٹنے موڑ کر بیٹھیں، تھوڑا پیچھے جھکیں۔'),
      t('Rotate your torso side to side.', 'دھڑ کو دائیں بائیں گھمائیں۔'),
      t('Keep your chest lifted.', 'سینہ اٹھا رکھیں۔'),
    ],
  },
  {
    id: 'band-pull-apart',
    name: t('Band pull-apart', 'بینڈ پُل اپارٹ'),
    tip: t('Squeeze your shoulder blades together.', 'کندھوں کی ہڈیاں آپس میں کسیں۔'),
    primaryMuscles: ['traps'],
    secondaryMuscles: ['shoulders'],
    equipment: 'bands',
    level: 'beginner',
    steps: [
      t('Hold a band at shoulder height.', 'بینڈ کندھوں کی اونچائی پر پکڑیں۔'),
      t('Pull it apart until it touches your chest.', 'اسے کھینچ کر سینے تک لائیں۔'),
      t('Return slowly.', 'آہستہ سے واپس لائیں۔'),
    ],
  },
  {
    id: 'superman',
    name: t('Superman hold', 'سپرمین ہولڈ'),
    tip: t(
      'Look at the floor to keep your neck long.',
      'گردن سیدھی رکھنے کے لیے زمین کی طرف دیکھیں۔',
    ),
    primaryMuscles: ['lowerBack'],
    secondaryMuscles: ['glutes'],
    equipment: 'none',
    level: 'beginner',
    steps: [
      t('Lie face down, arms forward.', 'منہ کے بل لیٹیں، بازو آگے۔'),
      t('Lift arms, chest and legs off the floor.', 'بازو، سینہ اور ٹانگیں زمین سے اٹھائیں۔'),
      t('Hold, then lower.', 'رکیں، پھر نیچے آئیں۔'),
    ],
  },
  {
    id: 'farmer-carry',
    name: t("Farmer's carry", 'فارمرز کیری'),
    tip: t('Short, quick steps.', 'چھوٹے، تیز قدم۔'),
    primaryMuscles: ['forearms'],
    secondaryMuscles: ['traps', 'abs'],
    equipment: 'dumbbells',
    level: 'beginner',
    steps: [
      t('Pick up heavy dumbbells.', 'بھاری ڈمبل اٹھائیں۔'),
      t('Walk tall for 30 to 40 metres.', '30 سے 40 میٹر سیدھے چلیں۔'),
      t('Set them down with a flat back.', 'کمر سیدھی رکھ کر نیچے رکھیں۔'),
    ],
  },
  {
    id: 'reverse-lunge',
    name: t('Reverse lunge', 'ریورس لنج'),
    tip: t('Keep your front knee over your ankle.', 'اگلا گھٹنا ٹخنے کے اوپر رکھیں۔'),
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings', 'calves'],
    equipment: 'none',
    level: 'beginner',
    steps: [
      t('Stand tall, then step one foot back.', 'سیدھے کھڑے ہوں، پھر ایک پاؤں پیچھے رکھیں۔'),
      t(
        'Lower until both knees are bent at about 90 degrees.',
        'دونوں گھٹنے تقریباً 90 درجے مڑنے تک نیچے جائیں۔',
      ),
      t('Push through your front heel to come back up.', 'اگلی ایڑی سے زور لگا کر واپس اٹھیں۔'),
    ],
  },
];
