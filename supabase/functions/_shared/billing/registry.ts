import type { PaymentProvider } from './provider.ts';

/** The providers that are set up (have keys), by id. */
export interface ProviderRegistry {
  get(id: string): PaymentProvider | null;
  readonly ids: readonly string[];
}

export function createProviderRegistry(providers: readonly PaymentProvider[]): ProviderRegistry {
  const byId = new Map(providers.map((provider) => [provider.id, provider]));
  if (byId.size !== providers.length) throw new Error('two payment providers share an id');
  return { get: (id) => byId.get(id) ?? null, ids: [...byId.keys()] };
}
