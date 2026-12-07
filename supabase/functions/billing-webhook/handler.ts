import { WebhookSignatureError } from '../_shared/billing/provider.ts';
import type { ProviderRegistry } from '../_shared/billing/registry.ts';
import type { BillingStore } from '../_shared/billing/store.ts';

export interface WebhookDeps {
  providers: ProviderRegistry;
  store: Pick<BillingStore, 'record'>;
  /** Error reporting without personal data: a code, never the payload. */
  reportError(code: string): void;
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

/**
 * POST /billing-webhook/<provider>. Answers 2xx once the event is stored (or is not one we use),
 * so the provider stops sending it; anything else makes the provider retry later.
 */
export async function handleWebhookRequest(req: Request, deps: WebhookDeps): Promise<Response> {
  if (req.method !== 'POST') return json(405, { error: 'POST only' });
  const providerId = new URL(req.url).pathname.split('/').filter(Boolean).pop() ?? '';
  const provider = deps.providers.get(providerId);
  if (!provider) return json(404, { error: 'unknown payment provider' });
  try {
    const update = await provider.parseWebhook({ headers: req.headers, rawBody: await req.text() });
    if (!update) return json(200, { received: true, outcome: 'ignored' });
    return json(200, { received: true, outcome: await deps.store.record(update) });
  } catch (error) {
    if (error instanceof WebhookSignatureError) {
      deps.reportError(`webhook_signature:${provider.id}`);
      return json(400, { error: 'invalid signature' });
    }
    deps.reportError(
      `webhook_failed:${provider.id}:${error instanceof Error ? error.name : 'unknown'}`,
    );
    return json(500, { error: 'not processed' });
  }
}
