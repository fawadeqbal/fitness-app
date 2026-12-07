// Stripe webhook signatures: `Stripe-Signature: t=<unix seconds>,v1=<hex HMAC-SHA256>`, signed
// over `${t}.${raw body}` with the endpoint's signing secret (whsec_...). More than one v1 can
// arrive while a secret is being rolled. Old signatures are refused so a captured request
// cannot be replayed later.

/** Stripe's own default: five minutes either way. */
export const SIGNATURE_TOLERANCE_SEC = 300;

const MS_PER_SEC = 1000;
const HEX_SHA256 = /^[0-9a-f]{64}$/;
const encoder = new TextEncoder();

interface SignatureHeader {
  readonly timestamp: number;
  readonly signatures: readonly string[];
}

export function parseSignatureHeader(header: string): SignatureHeader | null {
  let timestamp: number | null = null;
  const signatures: string[] = [];
  for (const part of header.split(',')) {
    const separator = part.indexOf('=');
    if (separator < 0) continue;
    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    if (key === 't' && /^\d+$/.test(value)) timestamp = Number(value);
    if (key === 'v1' && HEX_SHA256.test(value)) signatures.push(value);
  }
  return timestamp === null || signatures.length === 0 ? null : { timestamp, signatures };
}

const fromHex = (hex: string): Uint8Array<ArrayBuffer> => {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return bytes;
};

/** True when one of the header's signatures matches and it is recent. Constant-time compare. */
export async function verifyStripeSignature(
  rawBody: string,
  header: string | null,
  secret: string,
  nowMs: number,
): Promise<boolean> {
  if (!header || !secret) return false;
  const parsed = parseSignatureHeader(header);
  if (!parsed) return false;
  if (Math.abs(nowMs / MS_PER_SEC - parsed.timestamp) > SIGNATURE_TOLERANCE_SEC) return false;
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  );
  const signed = encoder.encode(`${parsed.timestamp}.${rawBody}`);
  for (const signature of parsed.signatures) {
    if (await crypto.subtle.verify('HMAC', key, fromHex(signature), signed)) return true;
  }
  return false;
}
