import { adminResources, isRtl, resolveLocale, resources, siteCopy } from '../index';

const flatKeys = (value: object, prefix = ''): string[] =>
  Object.entries(value).flatMap(([key, child]) =>
    typeof child === 'string' ? [`${prefix}${key}`] : flatKeys(child as object, `${prefix}${key}.`),
  );

const placeholders = (text: string) => [...text.matchAll(/{{(\w+)}}/g)].map((m) => m[1]).sort();

describe.each([
  ['app', resources],
  ['admin', adminResources],
  ['site', { en: { translation: siteCopy.en }, ur: { translation: siteCopy.ur } }],
] as const)('%s i18n resources', (_name, bundle) => {
  const en = bundle.en.translation;
  const ur = bundle.ur.translation;

  it('has the same keys in every locale', () => {
    expect(flatKeys(ur)).toEqual(flatKeys(en));
  });

  it('keeps the same placeholders in every translation', () => {
    const lookup = (root: object, path: string) =>
      path
        .split('.')
        .reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], root) as string;
    for (const key of flatKeys(en)) {
      expect({ key, vars: placeholders(lookup(ur, key)) }).toEqual({
        key,
        vars: placeholders(lookup(en, key)),
      });
    }
  });

  it('has no empty strings', () => {
    const lookup = (root: object) => flatKeys(root).length;
    expect(lookup(en)).toBeGreaterThan(0);
    expect(JSON.stringify(ur)).not.toContain('""');
  });

  it('resolves device locales and direction', () => {
    expect(resolveLocale(['ur-PK', 'en-US'])).toBe('ur');
    expect(resolveLocale(['fr-FR', 'en-GB'])).toBe('en');
    expect(resolveLocale(['de'])).toBe('en');
    expect(isRtl('ur')).toBe(true);
    expect(isRtl('en')).toBe(false);
  });
});
