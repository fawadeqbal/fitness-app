import { assertEquals } from '@std/assert';

import { classifyDevice, classifyOs, classifySource, isBot, referrerHost } from './classify.ts';

const UA = {
  androidPhone:
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36',
  androidTablet:
    'Mozilla/5.0 (Linux; Android 13; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  iphone:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  ipad: 'Mozilla/5.0 (iPad; CPU OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1',
  windows:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
  linux: 'Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0',
};

Deno.test('devices and operating systems', () => {
  assertEquals(classifyDevice(UA.androidPhone), 'mobile');
  assertEquals(classifyDevice(UA.androidTablet), 'tablet');
  assertEquals(classifyDevice(UA.iphone), 'mobile');
  assertEquals(classifyDevice(UA.ipad), 'tablet');
  assertEquals(classifyDevice(UA.windows), 'desktop');
  assertEquals(classifyOs(UA.androidPhone), 'android');
  assertEquals(classifyOs(UA.iphone), 'ios');
  assertEquals(classifyOs(UA.ipad), 'ios');
  assertEquals(classifyOs(UA.windows), 'windows');
  assertEquals(classifyOs(UA.mac), 'mac');
  assertEquals(classifyOs(UA.linux), 'linux');
  assertEquals(classifyOs('SomethingElse/1.0'), 'other');
});

Deno.test('bots, previews and empty user agents', () => {
  assertEquals(isBot('Mozilla/5.0 (compatible; bingbot/2.0)'), true);
  assertEquals(isBot('facebookexternalhit/1.1'), true);
  assertEquals(isBot('WhatsApp/2.23 link preview'), true);
  assertEquals(isBot('curl/8.5.0'), true);
  assertEquals(isBot(''), true);
  assertEquals(isBot(UA.androidPhone), false);
});

Deno.test('referrer hosts drop www, our own site and junk', () => {
  assertEquals(referrerHost('https://www.Google.com/search?q=x', 'pulsepeak.app'), 'google.com');
  assertEquals(referrerHost('https://www.pulsepeak.app/ur/', 'pulsepeak.app'), null);
  assertEquals(referrerHost('', 'pulsepeak.app'), null);
  assertEquals(referrerHost('not a url', null), null);
  assertEquals(referrerHost('android-app://com.google.android.gm/', null), null);
});

Deno.test('sources', () => {
  assertEquals(classifySource(null, false), 'direct');
  assertEquals(classifySource('google.com.pk', false), 'search');
  assertEquals(classifySource('duckduckgo.com', false), 'search');
  assertEquals(classifySource('t.co', false), 'social');
  assertEquals(classifySource('m.youtube.com', false), 'social');
  assertEquals(classifySource('wa.me', false), 'social');
  assertEquals(classifySource('news.ycombinator.com', false), 'referral');
  assertEquals(classifySource('google.com', true), 'campaign');
});
