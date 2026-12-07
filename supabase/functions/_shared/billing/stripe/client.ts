// A small Stripe REST client (adapter): form-encoded requests, a pinned API version, timeouts and
// typed errors. No SDK, so the Edge Functions stay small and the API version only changes here.
import { z } from 'zod';

/** Every request, and the webhook endpoint (docs/PAYMENTS.md), use this version. */
export const STRIPE_API_VERSION = '2025-08-27.basil';

const STRIPE_API = 'https://api.stripe.com';
const DEFAULT_TIMEOUT_MS = 10_000;

export type FormValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | readonly FormValue[]
  | { readonly [key: string]: FormValue };
export type FormParams = { readonly [key: string]: FormValue };

const isList = (value: FormValue): value is readonly FormValue[] => Array.isArray(value);

/**
 * Stripe's form encoding, as its own libraries send it: nested objects as a[b]=c, lists as
 * a[0]=c, brackets left readable; null and undefined values left out.
 */
export function encodeForm(params: FormParams): string {
  const pairs: string[] = [];
  const add = (key: string, value: FormValue): void => {
    if (value === null || value === undefined) return;
    if (isList(value)) {
      value.forEach((item, index) => add(`${key}[${index}]`, item));
    } else if (typeof value === 'object') {
      for (const [name, item] of Object.entries(value))
        add(`${key}[${encodeURIComponent(name)}]`, item);
    } else {
      pairs.push(`${key}=${encodeURIComponent(String(value))}`);
    }
  };
  for (const [key, value] of Object.entries(params)) add(encodeURIComponent(key), value);
  return pairs.join('&');
}

/** Stripe ids (sub_..., cus_..., sub_sched_...) are safe to put in a URL path. */
export const STRIPE_ID_PATTERN = /^[A-Za-z0-9_]{3,255}$/;

export const stripePath = (base: string, id: string): string => {
  if (!STRIPE_ID_PATTERN.test(id)) throw new Error('not a Stripe id');
  return `${base}/${id}`;
};

/** A Stripe error, without its message (it can echo what was sent). */
export class StripeApiError extends Error {
  constructor(
    readonly status: number,
    readonly type: string,
    readonly code: string | null,
  ) {
    super(`stripe ${status} ${type}${code ? ` ${code}` : ''}`);
    this.name = 'StripeApiError';
  }
}

const errorBodySchema = z.object({
  error: z.object({ type: z.string(), code: z.string().nullish() }),
});

export interface StripeClient {
  get(path: string, query?: FormParams): Promise<unknown>;
  /** idempotencyKey: a retry with the same key returns the first result instead of a copy. */
  post(path: string, body: FormParams, idempotencyKey?: string): Promise<unknown>;
  del(path: string): Promise<unknown>;
}

export interface StripeClientOptions {
  readonly secretKey: string;
  readonly fetch?: typeof fetch;
  readonly timeoutMs?: number;
}

export function createStripeClient(options: StripeClientOptions): StripeClient {
  const doFetch = options.fetch ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  async function send(
    method: 'GET' | 'POST' | 'DELETE',
    path: string,
    params?: FormParams,
    idempotencyKey?: string,
  ): Promise<unknown> {
    const headers = new Headers({
      Authorization: `Bearer ${options.secretKey}`,
      'Stripe-Version': STRIPE_API_VERSION,
    });
    const encoded = params ? encodeForm(params) : '';
    let url = `${STRIPE_API}${path}`;
    let body: string | undefined;
    if (method === 'POST') {
      headers.set('Content-Type', 'application/x-www-form-urlencoded');
      body = encoded;
    } else if (encoded) {
      url = `${url}?${encoded}`;
    }
    if (idempotencyKey) headers.set('Idempotency-Key', idempotencyKey);
    const response = await doFetch(url, {
      method,
      headers,
      body,
      signal: AbortSignal.timeout(timeoutMs),
    });
    const json: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const parsed = errorBodySchema.safeParse(json);
      throw new StripeApiError(
        response.status,
        parsed.success ? parsed.data.error.type : 'api_error',
        parsed.success ? (parsed.data.error.code ?? null) : null,
      );
    }
    return json;
  }

  return {
    get: (path, query) => send('GET', path, query),
    post: (path, body, idempotencyKey) => send('POST', path, body, idempotencyKey),
    del: (path) => send('DELETE', path),
  };
}
