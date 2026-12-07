/** Activity, sleep, heart, body and food data read from Health Connect (Android). */
export const healthEn = {
  title: 'From Health Connect',
  consentTitle: 'Bring in your activity, sleep, heart and body data',
  consentBody: 'From Health Connect, which also carries Samsung Health, Fitbit and more.',
  privacy:
    'We only read: steps, distance, calories, workouts, floors, sleep, heart rate, blood oxygen, breathing rate, blood pressure, weight, body fat, food and water. They stay on this phone: never uploaded, shared or used for ads. You choose what to share, and can stop any time in Health Connect.',
  connect: 'Connect Health Connect',
  nothingShared:
    'Nothing was shared. You can choose what to share in Health Connect whenever you like.',
  connectError: "We couldn't open Health Connect. Please try again.",
  openSettings: 'Open Health Connect',
  manage: 'Manage in Health Connect',
  updateTitle: 'Health Connect needs an update',
  updateBody: 'Update it from the Play Store to see your health data here.',
  loadError: "We couldn't read from Health Connect just now.",
  emptyBody: 'Nothing yet today. Data from your watch or phone shows up here once it syncs.',
  noData: 'No data yet',
  notShared: 'Not shared',
  metrics: {
    steps: 'Steps today',
    sleep: 'Sleep last night',
    weight: 'Latest weight',
  },
  sleepValue: '{{hours}} h {{minutes}} min',
  kg: '{{value}} kg',
  rowA11y: '{{name}}: {{value}}',
} as const;
