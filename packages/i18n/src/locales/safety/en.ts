/** "This hurts" in the workout player: stop, check for red flags, swap or skip. */
export const safetyEn = {
  hurts: {
    open: 'This hurts',
    title: 'Sorry it hurts',
    body: 'Stop this move. Pain is a signal to listen to, not something to push through.',
    redFlag:
      'Sharp or sudden pain, chest pain, dizziness or trouble breathing? Stop now and get medical help.',
    where: 'Where does it hurt?',
    swapsTitle: 'Moves that leave it alone',
    noSwaps: 'Nothing for this area is safe to do with it sore. Skip it today and let it rest.',
    skip: 'Skip this exercise',
    end: 'End the workout',
    rest: 'Rest this area in my plan',
    rested: 'Your plan will rest this area. Change it any time in Edit plan.',
    skipped: 'Skipped {{name}}',
  },
} as const;
