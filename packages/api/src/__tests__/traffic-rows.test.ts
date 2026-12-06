import { adminTrafficSchema } from '../traffic';

const result = {
  totals: { views: 40, visitors: 12, downloads: 5, downloaders: 4, signups: 2 },
  daily: [{ day: '2026-12-05', views: 40, visitors: 12, downloads: 5, signups: 2 }],
  countries: [
    { code: 'PK', visitors: 9, downloads: 4 },
    { code: '', visitors: 3, downloads: 0 },
  ],
  cities: [{ city: 'Lahore', code: 'PK', visitors: 6 }],
  sources: [{ source: 'search', visitors: 7, downloads: 3 }],
  referrers: [{ host: 'google.com', visitors: 7 }],
  campaigns: [{ campaign: 'launch', source: 'instagram', medium: '', visitors: 2, downloads: 1 }],
  devices: [{ device: 'mobile', visitors: 10 }],
  systems: [{ os: 'android', visitors: 9 }],
  languages: [
    { locale: 'en', visitors: 5, signups: 1 },
    { locale: 'ur', visitors: 7, signups: 1 },
  ],
  pages: [{ path: '/ur/', views: 22 }],
};

describe('admin traffic', () => {
  it('parses the RPC result, including visits without a country', () => {
    const parsed = adminTrafficSchema.parse(result);
    expect(parsed.totals.downloaders).toBe(4);
    expect(parsed.countries[1]?.code).toBe('');
  });

  it('rejects unknown buckets and negative counts', () => {
    expect(() =>
      adminTrafficSchema.parse({
        ...result,
        sources: [{ source: 'ads', visitors: 1, downloads: 0 }],
      }),
    ).toThrow();
    expect(() =>
      adminTrafficSchema.parse({ ...result, totals: { ...result.totals, views: -1 } }),
    ).toThrow();
  });
});
