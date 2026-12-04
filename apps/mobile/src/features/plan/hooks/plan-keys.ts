/** Query key factory for plans (rulebook: no inline key arrays). */
export const planKeys = {
  all: ['plans'] as const,
  today: (day: string) => [...planKeys.all, 'today', day] as const,
  ahead: (day: string) => [...planKeys.all, 'ahead', day] as const,
  byId: (planId: string) => [...planKeys.all, 'by-id', planId] as const,
  profile: () => [...planKeys.all, 'profile'] as const,
  checkIns: () => [...planKeys.all, 'check-ins'] as const,
};
