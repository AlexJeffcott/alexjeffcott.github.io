import { expect, test } from 'bun:test';
import { directionOf, siteLanguages } from './languages.ts';
import type { Direction } from './types.ts';

test('the first language is at the top of the site, each other under its language code', () => {
  expect(
    siteLanguages(['en-GB', 'it-IT', 'ar']).map(({ locale, prefix, dir }) => ({
      locale,
      prefix,
      dir,
    })),
  ).toEqual([
    { locale: 'en-GB', prefix: '/', dir: 'ltr' },
    { locale: 'it-IT', prefix: '/it/', dir: 'ltr' },
    { locale: 'ar', prefix: '/ar/', dir: 'rtl' },
  ]);
});

test.each<[string, Direction]>([
  ['en-GB', 'ltr'],
  ['it-IT', 'ltr'],
  ['ar', 'rtl'],
  ['he', 'rtl'],
  ['fa', 'rtl'],
])('%s reads %s', (locale, dir) => {
  expect(directionOf(locale)).toBe(dir);
});

test('refuses a tag that is not canonical, and names the canonical form', () => {
  expect(() => siteLanguages(['en-gb'])).toThrow('write "en-GB"');
});

test('refuses a language with no strings', () => {
  expect(() => siteLanguages(['en-GB', 'fr-FR'])).toThrow('add src/strings/fr-FR.ts');
});

test('refuses no languages', () => {
  expect(() => siteLanguages([])).toThrow('lists no language');
});

test('refuses two languages that share an address', () => {
  expect(() => siteLanguages(['en-GB', 'it-IT', 'it-IT'])).toThrow('/it/');
});
