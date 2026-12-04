import { defineAll } from './taxonomy';

export const MOBILITY = defineAll('mobility', [
  { id: 'cat-cow', name: 'Cat-cow', pattern: 'flow', kit: ['mat'], measure: 'time', primary: ['lowerBack'], secondary: ['abs'],
    steps: ['On hands and knees.', 'Round your back up like a cat as you breathe out.', 'Let your belly drop and look up as you breathe in.'], tip: 'Move slowly with your breath.' },
  { id: 'worlds-greatest-stretch', name: "World's greatest stretch", pattern: 'flow', measure: 'reps', primary: ['glutes', 'hamstrings'], secondary: ['obliques', 'quads'],
    steps: ['Step into a long lunge, hands on the floor.', 'Drop your elbow towards your front foot, then reach that arm to the sky.', 'Switch sides.'], tip: 'A great warm-up before any workout.' },
  { id: 'hip-90-90', name: '90/90 hip switch', pattern: 'flow', kit: ['mat'], primary: ['glutes'], secondary: ['quads'],
    steps: ['Sit with both knees bent at 90 degrees, one in front, one to the side.', 'Rotate both knees to the other side.', 'Keep switching slowly.'], tip: 'Use your hands for support at first.' },
  { id: 'open-book', name: 'Open book rotation', pattern: 'rotation', kit: ['mat'], primary: ['traps'], secondary: ['chest', 'obliques'],
    steps: ['Lie on your side, knees bent, arms together in front.', 'Open the top arm across to the other side.', 'Follow your hand with your eyes, then return.'], tip: 'Keep your knees together.' },
  { id: 'ankle-mobility', name: 'Knee-to-wall ankle stretch', pattern: 'stretch', measure: 'reps', primary: ['calves'],
    steps: ['Face a wall with one foot a hand-width away.', 'Push your knee forward to touch the wall, heel down.', 'Move the foot back as it gets easier.'], tip: 'Helps you squat deeper.' },
  { id: 'shoulder-dislocate', name: 'Band shoulder pass-through', pattern: 'flow', kit: ['band'], primary: ['shoulders'], secondary: ['chest'],
    steps: ['Hold a band wide in front of your hips.', 'Lift it over your head and behind you with straight arms.', 'Bring it back over.'], tip: 'Grip wider if it pinches.' },
  { id: 'deep-squat-hold', name: 'Deep squat hold', pattern: 'squat', measure: 'time', primary: ['glutes', 'quads'], secondary: ['calves'],
    steps: ['Squat as deep as is comfortable.', 'Push your knees out with your elbows.', 'Breathe and hold.'], tip: 'Hold a door frame for balance.' },
  { id: 'foam-roll-quads', name: 'Foam roll: thighs', pattern: 'stretch', kit: ['foamRoller'], measure: 'time', primary: ['quads'], noPro: true,
    steps: ['Lie face down with the roller under your thighs.', 'Roll slowly from hip to just above the knee.', 'Pause on tight spots.'], tip: 'Uncomfortable is fine; sharp pain is not.' },
  { id: 'foam-roll-back', name: 'Foam roll: upper back', pattern: 'stretch', kit: ['foamRoller'], measure: 'time', primary: ['traps'], secondary: ['lats'], noPro: true,
    steps: ['Lie with the roller under your upper back, hands behind your head.', 'Lift your hips and roll slowly.', 'Avoid rolling your lower back.'], tip: 'Breathe out on tight spots.' },
]);

export const STRETCHING = defineAll('stretching', [
  { id: 'hamstring-stretch', name: 'Standing hamstring stretch', pattern: 'stretch', measure: 'time', primary: ['hamstrings'], secondary: ['calves'],
    steps: ['Put one heel on a low step, leg straight.', 'Hinge forward with a flat back.', 'Hold for 30 seconds each side.'], tip: 'Reach with your chest, not your hands.' },
  { id: 'hip-flexor-stretch', name: 'Kneeling hip flexor stretch', pattern: 'stretch', kit: ['mat'], measure: 'time', primary: ['quads'], secondary: ['abs'],
    steps: ['Kneel on one knee, other foot in front.', 'Squeeze the glute of the back leg.', 'Shift forward until you feel the front of the hip.'], tip: 'Great after sitting all day.' },
  { id: 'quad-stretch', name: 'Standing quad stretch', pattern: 'stretch', measure: 'time', primary: ['quads'],
    steps: ['Hold a wall for balance.', 'Pull one heel towards your glute.', 'Keep your knees together and hold.'], tip: 'Tuck your hips under a little.' },
  { id: 'doorway-chest-stretch', name: 'Doorway chest stretch', pattern: 'stretch', measure: 'time', primary: ['chest'], secondary: ['shoulders'],
    steps: ['Forearm on a door frame, elbow at shoulder height.', 'Step through the doorway.', 'Hold, then switch.'], tip: 'Gentle stretch, no pain.' },
  { id: 'figure-four', name: 'Figure-four glute stretch', pattern: 'stretch', kit: ['mat'], measure: 'time', primary: ['glutes'],
    steps: ['Lie on your back and cross one ankle over the other knee.', 'Pull the lower leg towards you.', 'Hold, then switch.'], tip: 'Relax your shoulders on the floor.' },
  { id: 'calf-stretch', name: 'Wall calf stretch', pattern: 'stretch', measure: 'time', primary: ['calves'],
    steps: ['Hands on a wall, one foot back.', 'Press the back heel down, knee straight.', 'Hold, then switch.'], tip: 'Bend the back knee to stretch lower down.' },
  { id: 'cross-body-shoulder', name: 'Cross-body shoulder stretch', pattern: 'stretch', measure: 'time', primary: ['shoulders'], secondary: ['traps'],
    steps: ['Bring one arm across your chest.', 'Hold it with the other arm above the elbow.', 'Hold, then switch.'], tip: 'Keep the shoulder down.' },
  { id: 'lat-stretch', name: 'Overhead lat stretch', pattern: 'stretch', measure: 'time', primary: ['lats'], secondary: ['obliques'],
    steps: ['Reach both arms overhead and hold one wrist.', 'Lean to the side.', 'Hold, then switch.'], tip: 'Breathe into your ribs.' },
]);

export const YOGA = defineAll('yoga', [
  { id: 'downward-dog', name: 'Downward dog', pattern: 'stretch', kit: ['mat'], measure: 'time', primary: ['hamstrings', 'shoulders'], secondary: ['calves', 'lats'],
    steps: ['From hands and knees, lift your hips up and back.', 'Press the floor away with your hands.', 'Let your heels sink towards the floor.'], tip: 'Bend your knees to keep a long back.' },
  { id: 'cobra', name: 'Cobra', pattern: 'stretch', kit: ['mat'], measure: 'time', primary: ['lowerBack'], secondary: ['abs', 'chest'],
    steps: ['Lie face down, hands under your shoulders.', 'Lift your chest using your back.', 'Keep elbows soft and hold.'], tip: 'Low cobra is enough.' },
  { id: 'childs-pose', name: "Child's pose", pattern: 'stretch', kit: ['mat'], measure: 'time', primary: ['lowerBack'], secondary: ['lats', 'glutes'],
    steps: ['Kneel and sit back on your heels.', 'Reach your arms forward on the floor.', 'Rest your forehead down and breathe.'], tip: 'A resting pose between harder ones.' },
  { id: 'warrior-two', name: 'Warrior II', pattern: 'balance', kit: ['mat'], measure: 'time', primary: ['quads'], secondary: ['shoulders', 'glutes'],
    steps: ['Step your feet wide, front foot forward.', 'Bend the front knee over the ankle.', 'Reach your arms out and look past the front hand.'], tip: 'Back leg strong and straight.' },
  { id: 'sun-salutation', name: 'Sun salutation', pattern: 'flow', kit: ['mat'], measure: 'reps', level: 'i', primary: ['shoulders', 'hamstrings'], secondary: ['chest', 'abs', 'lowerBack'],
    steps: ['Reach up, fold forward, step back to plank.', 'Lower down, lift into cobra, then downward dog.', 'Step forward, fold and rise.'], tip: 'One breath for each move.' },
  { id: 'tree-pose', name: 'Tree pose', pattern: 'balance', measure: 'time', primary: ['calves'], secondary: ['glutes', 'abs'],
    steps: ['Stand on one leg.', 'Place the other foot on your calf or inner thigh, never the knee.', 'Hands together and hold.'], tip: 'Fix your eyes on one spot.' },
  { id: 'pigeon', name: 'Pigeon pose', pattern: 'stretch', kit: ['mat'], level: 'i', measure: 'time', primary: ['glutes'], secondary: ['quads'],
    steps: ['From downward dog, bring one knee forward behind your wrist.', 'Lay the back leg long behind you.', 'Lower your chest and hold.'], tip: 'Put a cushion under the hip if needed.' },
]);

export const PILATES = defineAll('pilates', [
  { id: 'hundred', name: 'The hundred', pattern: 'core', kit: ['mat'], measure: 'reps', level: 'i', primary: ['abs'],
    steps: ['Lie on your back, legs lifted, head and shoulders up.', 'Pump your arms up and down.', 'Breathe in for 5 pumps, out for 5; do 100.'], tip: 'Bend the knees to protect your back.' },
  { id: 'roll-up', name: 'Roll-up', pattern: 'core', kit: ['mat'], level: 'i', primary: ['abs'], secondary: ['hamstrings'],
    steps: ['Lie flat with arms overhead.', 'Roll up one bone at a time to reach your toes.', 'Roll back down slowly.'], tip: 'Bend your knees if you get stuck.' },
  { id: 'single-leg-stretch', name: 'Single-leg stretch', pattern: 'core', kit: ['mat'], primary: ['abs'],
    steps: ['Head and shoulders up, one knee in, the other leg long.', 'Switch legs with control.', 'Keep your lower back down.'], tip: 'The lower the straight leg, the harder.' },
  { id: 'clamshell', name: 'Clamshell', pattern: 'legsIso', kit: ['mat', 'band'], primary: ['glutes'],
    steps: ['Lie on your side, knees bent, band above the knees.', 'Open the top knee, feet together.', 'Close slowly.'], tip: 'Do not roll your hips back.' },
  { id: 'swimming', name: 'Swimming', pattern: 'core', kit: ['mat'], measure: 'time', primary: ['lowerBack'], secondary: ['glutes', 'shoulders'],
    steps: ['Lie face down, arms and legs long.', 'Lift them a little off the floor.', 'Flutter opposite arms and legs.'], tip: 'Keep your neck long.' },
]);

export const BALANCE = defineAll('balance', [
  { id: 'single-leg-stand', name: 'Single-leg stand', pattern: 'balance', measure: 'time', primary: ['calves'], secondary: ['glutes'],
    steps: ['Stand near a wall for safety.', 'Lift one foot off the floor.', 'Hold for 30 seconds, then switch.'], tip: 'Close your eyes to make it harder.' },
  { id: 'heel-to-toe-walk', name: 'Heel-to-toe walk', pattern: 'balance', measure: 'distance', primary: ['calves'], secondary: ['abs'],
    steps: ['Walk in a straight line.', 'Place one heel right in front of the other toes.', 'Look ahead, not down.'], tip: 'Arms out to the sides help.' },
  { id: 'single-leg-reach', name: 'Single-leg reach', pattern: 'balance', level: 'i', primary: ['glutes'], secondary: ['quads', 'calves'],
    steps: ['Stand on one leg, knee soft.', 'Reach the other foot forward, to the side, then behind.', 'Return to the middle each time.'], tip: 'Great for knee and ankle stability.' },
]);
