import { assertEquals } from '@std/assert';

import { clientIp, createGeoLookup, placeFromHeaders } from './geo.ts';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

Deno.test('reads platform geo headers and ignores unknown codes', () => {
  assertEquals(placeFromHeaders(new Headers({ 'cf-ipcountry': 'pk', 'cf-ipcity': 'Karachi' })), {
    countryCode: 'PK',
    city: 'Karachi',
  });
  assertEquals(
    placeFromHeaders(
      new Headers({ 'x-vercel-ip-country': 'AE', 'x-vercel-ip-city': 'Dubai%20Marina' }),
    ),
    { countryCode: 'AE', city: 'Dubai Marina' },
  );
  assertEquals(placeFromHeaders(new Headers({ 'cf-ipcountry': 'XX' })), {
    countryCode: null,
    city: null,
  });
  assertEquals(placeFromHeaders(new Headers({ 'cf-ipcountry': 'T1' })).countryCode, null);
  assertEquals(placeFromHeaders(new Headers({ 'x-country-code': 'Pakistan' })).countryCode, null);
});

Deno.test('takes the first forwarded hop as the client address', () => {
  assertEquals(
    clientIp(new Headers({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' })),
    '203.0.113.7',
  );
  assertEquals(clientIp(new Headers({ 'x-real-ip': '198.51.100.2' })), '198.51.100.2');
  assertEquals(clientIp(new Headers()), '');
});

Deno.test('prefers headers and skips the lookup when they have a country', async () => {
  let calls = 0;
  const lookup = createGeoLookup('token', () => {
    calls += 1;
    return Promise.resolve(jsonResponse({ country: 'US', city: 'Austin' }));
  });
  const place = await lookup('203.0.113.7', new Headers({ 'cf-ipcountry': 'PK' }));
  assertEquals(place, { countryCode: 'PK', city: null });
  assertEquals(calls, 0);
});

Deno.test('falls back to ipinfo and degrades to unknown on errors', async () => {
  const urls: string[] = [];
  const ok = createGeoLookup('token', (input) => {
    urls.push(String(input));
    return Promise.resolve(jsonResponse({ country: 'pk', city: 'Lahore' }));
  });
  assertEquals(await ok('203.0.113.7', new Headers()), { countryCode: 'PK', city: 'Lahore' });
  assertEquals(urls, ['https://ipinfo.io/203.0.113.7/json?token=token']);

  const unknown = { countryCode: null, city: null };
  const bogon = createGeoLookup('token', () => Promise.resolve(jsonResponse({ bogon: true })));
  assertEquals(await bogon('10.0.0.1', new Headers()), unknown);
  const failing = createGeoLookup('token', () => Promise.reject(new Error('timeout')));
  assertEquals(await failing('203.0.113.7', new Headers()), unknown);
  const limited = createGeoLookup('token', () => Promise.resolve(jsonResponse({}, 429)));
  assertEquals(await limited('203.0.113.7', new Headers()), unknown);
});

Deno.test('looks up without a token (low volume) and never without an address', async () => {
  const urls: string[] = [];
  const fetcher = (input: string | URL | Request) => {
    urls.push(String(input));
    return Promise.resolve(jsonResponse({ country: 'AE', city: 'Dubai' }));
  };
  assertEquals(await createGeoLookup('', fetcher)('203.0.113.7', new Headers()), {
    countryCode: 'AE',
    city: 'Dubai',
  });
  assertEquals(urls, ['https://ipinfo.io/203.0.113.7/json']);
  assertEquals(await createGeoLookup('token', fetcher)('', new Headers()), {
    countryCode: null,
    city: null,
  });
  assertEquals(urls.length, 1);
});
