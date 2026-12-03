/** Query key factory for plans (rulebook: no inline key arrays). */
export const planKeys = {
  all: ['plans'] as const,
  today: (day: string) => [...planKeys.all, 'today', day] as const,
  byId: (planId: string) => [...planKeys.all, 'by-id', planId] as const,
};
