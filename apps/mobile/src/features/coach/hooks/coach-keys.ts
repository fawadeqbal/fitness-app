/** Query key factory for the coach (rulebook: no inline key arrays). */
export const coachKeys = {
  all: ['coach'] as const,
  messages: () => [...coachKeys.all, 'messages'] as const,
};
