export interface Badge {
  id: string;
  name: string;
  icon: string;
  how: string;
  earned: boolean;
}

export const BADGES: Badge[] = [
  { id: 'first-workout', name: 'First step', icon: 'directions_walk', how: 'Finish your first workout', earned: true },
  { id: 'week-streak', name: 'Week one', icon: 'local_fire_department', how: 'Keep a 1-week streak', earned: true },
  { id: 'hydrated', name: 'Hydrated', icon: 'water_drop', how: 'Hit your water goal 3 days', earned: true },
  { id: 'early-bird', name: 'Early bird', icon: 'wb_twilight', how: 'Train before 8 AM', earned: false },
  { id: 'first-pr', name: 'New record', icon: 'emoji_events', how: 'Set your first personal record', earned: false },
  { id: 'hundred-km', name: '100 km', icon: 'route', how: 'Walk 100 km in total', earned: false },
  { id: 'veggie', name: 'Green plate', icon: 'eco', how: 'Log 10 meals with vegetables', earned: false },
  { id: 'month-streak', name: 'Month strong', icon: 'calendar_month', how: 'Keep a 4-week streak', earned: false },
];

export const START_QUESTS = [
  { id: 'q1', text: 'Drink 2 glasses before noon', xp: 15, done: true, icon: 'water_drop' },
  { id: 'q2', text: 'Try one new exercise', xp: 20, done: false, icon: 'explore' },
  { id: 'q3', text: 'Log lunch with a photo', xp: 15, done: true, icon: 'photo_camera' },
];

export const FRIENDS = [
  { name: 'Hina Raza', steps: 61240 },
  { name: 'You', steps: 54800 },
  { name: 'Omar Sheikh', steps: 48210 },
  { name: 'Sara Malik', steps: 39950 },
];

