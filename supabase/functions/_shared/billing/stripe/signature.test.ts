import { assertEquals } from '@std/assert';

import {
  parseSignatureHeader,
  SIGNATURE_TOLERANCE_SEC,
  verifyStripeSignature,
} from './signature.ts';

// Made with Node's crypto.createHmac (not this code), so the check is independent.
const SECRET = 'whsec_test_secret';
const T = 1796551200; // 2026-12-06T10:00:00Z
const BODY = '{"id":"evt_1QxYz","object":"event","type":"customer.subscription.updated"}';
const V1 = 'ea5552abae99f2f290ebfd06ee0aac7bd70744496fd5bed494a66b8185b65a0b';
const NOW = T * 1000;
const OTHER = 'a'.repeat(64);

Deno.test('accepts Stripe’s signature over the raw body', async () => {
  assertEquals(await verifyStripeSignature(BODY, `t=${T},v1=${V1}`, SECRET, NOW), true);
});

Deno.test('accepts any matching v1 while a secret is rolled, and ignores v0', async () => {
  const header = `t=${T},v1=${OTHER},v0=${OTHER},v1=${V1}`;
  assertEquals(await verifyStripeSignature(BODY, header, SECRET, NOW), true);
});

Deno.test('refuses a changed body, another secret or a missing header', async () => {
  const header = `t=${T},v1=${V1}`;
  assertEquals(await verifyStripeSignature(`${BODY} `, header, SECRET, NOW), false);
  assertEquals(await verifyStripeSignature(BODY, header, 'whsec_other', NOW), false);
  assertEquals(await verifyStripeSignature(BODY, null, SECRET, NOW), false);
  assertEquals(await verifyStripeSignature(BODY, header, '', NOW), false);
});

Deno.test('refuses old or future signatures (replays)', async () => {
  const header = `t=${T},v1=${V1}`;
  const late = NOW + (SIGNATURE_TOLERANCE_SEC + 1) * 1000;
  const early = NOW - (SIGNATURE_TOLERANCE_SEC + 1) * 1000;
  assertEquals(await verifyStripeSignature(BODY, header, SECRET, late), false);
  assertEquals(await verifyStripeSignature(BODY, header, SECRET, early), false);
  assertEquals(await verifyStripeSignature(BODY, header, SECRET, NOW + 60_000), true);
});

Deno.test('reads only well-formed headers', () => {
  assertEquals(parseSignatureHeader(`t=${T},v1=${V1}`), { timestamp: T, signatures: [V1] });
  assertEquals(parseSignatureHeader(`t=${T}`), null);
  assertEquals(parseSignatureHeader(`v1=${V1}`), null);
  assertEquals(parseSignatureHeader(`t=soon,v1=${V1}`), null);
  assertEquals(parseSignatureHeader(`t=${T},v1=XYZ`), null);
  assertEquals(parseSignatureHeader('garbage'), null);
});
