export const workoutLogKeys = {
  all: ['workout-log'] as const,
  session: (sessionId: string) => [...workoutLogKeys.all, 'session', sessionId] as const,
  sessionsSince: (since: number) => [...workoutLogKeys.all, 'sessions-since', since] as const,
  setsSince: (since: number) => [...workoutLogKeys.all, 'sets-since', since] as const,
  pending: () => [...workoutLogKeys.all, 'pending'] as const,
};
