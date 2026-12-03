import {
  challengeLengthDays,
  challengeEntryStatus,
  isSlug,
  slugify,
  toIsoDay,
} from '../catalog/catalog';

describe('slugify', () => {
  it('turns a name into a database-safe id', () => {
    expect(slugify('Goblet Squat (DB)')).toBe('goblet-squat-db');
    expect(slugify('  Café   Push-up  ')).toBe('cafe-push-up');
  });

  it('returns an empty string when nothing is left', () => {
    expect(slugify('پُش اپ')).toBe('');
  });

  it('stays within the length limit without a trailing dash', () => {
    const slug = slugify(`${'a'.repeat(119)} b`);
    expect(slug.length).toBeLessThanOrEqual(120);
    expect(slug.endsWith('-')).toBe(false);
  });
});

describe('isSlug', () => {
  it('accepts lowercase words joined by single dashes', () => {
    expect(isSlug('push-up')).toBe(true);
    expect(isSlug('Push-up')).toBe(false);
    expect(isSlug('push--up')).toBe(false);
    expect(isSlug('')).toBe(false);
    expect(isSlug('a'.repeat(121))).toBe(false);
  });
});

describe('challenges', () => {
  const december = { isPublished: true, startsOn: '2026-12-01', endsOn: '2026-12-31' };

  it('reports draft, scheduled, live and ended', () => {
    expect(challengeEntryStatus({ ...december, isPublished: false }, '2026-12-10')).toBe('draft');
    expect(challengeEntryStatus(december, '2026-11-30')).toBe('scheduled');
    expect(challengeEntryStatus(december, '2026-12-01')).toBe('live');
    expect(challengeEntryStatus(december, '2026-12-31')).toBe('live');
    expect(challengeEntryStatus(december, '2027-01-01')).toBe('ended');
  });

  it('counts both the first and last day', () => {
    expect(challengeLengthDays(december)).toBe(31);
    expect(challengeLengthDays({ startsOn: '2026-12-03', endsOn: '2026-12-03' })).toBe(1);
  });

  it('reads the UTC day of an instant', () => {
    expect(toIsoDay(Date.parse('2026-12-03T23:30:00Z'))).toBe('2026-12-03');
  });
});
