/** Privacy (how we handle your data) and Licences (credits for what the app is built from). */
export const legalEn = {
  privacy: {
    title: 'Your privacy',
    open: 'How we handle your data',
    intro:
      'Your health data is yours. Here is what we keep, where it lives and how you stay in control.',
    sections: {
      stored: {
        title: 'What we keep',
        body: 'Your workouts, meals, water, weight, daily check-ins, plan and coach chat. Age and sex are optional. We never ask for contacts or your location.',
      },
      where: {
        title: 'Where it lives',
        body: 'Everything is saved on your phone first, so the app works offline. When you have an account it syncs to our database, where security rules let only you read it.',
      },
      coach: {
        title: 'The AI coach',
        body: 'When you message the coach, your message, your recent chat and how many workouts you did this week go to our server, which asks Claude (by Anthropic) for a reply. Your phone never talks to the AI directly, and the coach only changes your plan if you accept.',
      },
      never: {
        title: 'What we never do',
        body: 'We never sell your data or show ads. Error reports never include your health data, photos or sign-in details.',
      },
      control: {
        title: 'You are in control',
        body: 'Export my data gives you everything as one file. Delete account removes your account and all of its data from our servers and this phone. Both are on the You screen.',
      },
    },
  },
  licences: {
    title: 'Licences and credits',
    open: 'Licences and credits',
    intro: 'This app is built on open work by others. Thank you.',
    body: '3D body',
    bodyNote: 'Shared under CC BY-SA 4.0. Our adapted body model is shared under the same licence.',
    fonts: 'Fonts',
    fontsList: 'Inter, Plus Jakarta Sans and Noto Nastaliq Urdu',
    fontsNote: 'SIL Open Font License 1.1',
    software: 'Open-source software',
    softwareList: 'React Native, Expo, Supabase, TanStack Query, Zustand, three.js and more',
    softwareNote: 'Used under their MIT, Apache 2.0 and BSD licences',
    openLicence: 'Opens the licence in your browser',
  },
} as const;
