/** Query key factory for the person's plan and the Pro offer (rulebook: no inline key arrays). */
export const proKeys = {
  all: ['pro'] as const,
  plan: () => [...proKeys.all, 'plan'] as const,
  offer: () => [...proKeys.all, 'offer'] as const,
};
