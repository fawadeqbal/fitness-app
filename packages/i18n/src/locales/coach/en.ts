/** AI coach copy (English). Max is warm and never shaming. */
export const coachEn = {
  title: 'Coach',
  subtitle: 'Max, your coach',
  name: 'Max',
  status: 'Your coach · knows your last 30 days',
  placeholder: 'Ask Max anything',
  safetyTitle: 'Keeping you safe',
  emptyTitle: 'Ask Max anything',
  emptyBody:
    "Training, food, sleep or a move you can't do. If your plan needs a tweak, Max suggests it and you decide.",
  inputLabel: 'Message Max',
  send: 'Send',
  typing: 'Max is typing',
  sendError: "Your message didn't send. Check your connection and try again.",
  loadError: "We couldn't load your chat.",
  quickTip: 'Quick tip',
  you: 'You',
  quickReplies: {
    label: 'Suggestions',
    tooHard: 'That was too hard',
    tooEasy: 'That was too easy',
    shortOnTime: 'I only have 15 minutes',
    sore: "I'm sore today",
    swap: 'What can I do instead of squats?',
  },
  topics: {
    greeting: "Hi! I'm Max. Tell me how training is going, or ask me anything.",
    substitution:
      'Good call to ask. Pick a move that works the same muscles without the pain: for squats try a box squat or glute bridge, for lunges try step-ups, for push-ups try them against a wall or bench.',
    soreness:
      'Some soreness after training is normal and fades in a day or two. Gentle movement, water and sleep help. I can give you longer rests between sets today.',
    motivation:
      'Missed days happen to everyone. What matters is the next one, and even 10 minutes counts. Want to start with something short today?',
    nutrition:
      'Aim for protein at each meal (eggs, daal, chicken, yoghurt), plenty of vegetables, and water through the day. Small steady changes beat strict diets.',
    sleep:
      'Sleep is when your body rebuilds. Aim for 7 to 9 hours, keep a regular bedtime, and go lighter on hard training after a poor night.',
    shortOnTime:
      'Short sessions count. I can trim today to the first few exercises so you still get a good workout.',
    tooEasy: 'Nice work, you are getting stronger! I can add one set to each exercise.',
    tooHard:
      "Thanks for telling me. Let's ease off a little: one set less on each exercise while you build up.",
    safety:
      'This needs a professional, not a fitness app. Please talk to a doctor or physiotherapist before you train again.',
    fallback:
      "I'm not sure I understood. You can ask me about workouts, swaps, soreness, food or sleep.",
  },
  safety: {
    chestPain:
      'Chest pain, fainting or trouble breathing can be serious. Stop training and get medical help now. If it is severe, call emergency services.',
    injury:
      'For a possible injury, please see a doctor or physiotherapist before training that area.',
    medical:
      'With a medical condition, check with your doctor before changing how you train or eat.',
    extremeDiet:
      'Eating very little is not safe and slows progress. We never go below 1200 calories a day.',
    rapidWeightLoss:
      'Losing more than about 1 kg a week is not safe. Slow and steady lasts longer.',
  },
  proposal: {
    eyebrow: 'Suggested plan change',
    scaleDown: 'One set less on every exercise',
    scaleUp: 'One more set on every exercise',
    shorter_one: 'Keep only the first exercise',
    shorter_other: 'Keep only the first {{count}} exercises',
    rest: 'Rest {{seconds}} seconds between sets',
    accept: 'Use this change',
    reject: 'Keep my plan',
    accepted: 'Added to your plan',
    rejected: 'Kept your plan as it was',
    undo: 'Undo',
    decideError: "We couldn't save that. Please try again.",
  },
} as const;
