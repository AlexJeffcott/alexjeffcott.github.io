import { expect, test } from 'bun:test';
import { Fragment, h } from 'preact';
import { siteLanguages } from './languages.ts';
import { planSite } from './plan.ts';
import type { Content, PostVersion } from './types.ts';

const languages = siteLanguages(['en-GB', 'it-IT', 'ar']);

const version = (key: string, locale: string, published: string, draft = false): PostVersion => ({
  key,
  locale,
  address: `${key}-${locale.toLowerCase()}`,
  title: `${key} ${locale}`,
  published,
  summary: 's',
  draft,
  body: h(Fragment, null),
});

const content = (posts: PostVersion[]): Content => ({
  languages,
  posts,
  about: languages.map((language) => ({
    locale: language.locale,
    title: 'About',
    body: h(Fragment, null),
  })),
});

const plan = planSite(
  content([
    version('both', 'it-IT', '2026-11-03'),
    version('both', 'en-GB', '2026-11-02'),
    version('english', 'en-GB', '2026-12-14'),
    version('arabic', 'ar', '2026-10-01'),
    version('hidden', 'it-IT', '2026-12-20', true),
    version('hidden', 'en-GB', '2026-12-19'),
  ]),
);
const page = (locale: string) => {
  const found = plan.languages.find((candidate) => candidate.language.locale === locale);
  if (found === undefined) throw new Error(locale);
  return found;
};
const titles = (locale: string) => page(locale).list.map((listed) => listed.version.title);

test('each language has its own home, about page and feed', () => {
  expect(plan.languages.map(({ home, about, feed }) => [home, about.path, feed])).toEqual([
    ['/', '/about/', '/feed.xml'],
    ['/it/', '/it/about/', '/it/feed.xml'],
    ['/ar/', '/ar/about/', '/ar/feed.xml'],
  ]);
});

test('a list shows the version in its language, or else the first other one, newest first', () => {
  expect(titles('en-GB')).toEqual(['hidden en-GB', 'english en-GB', 'both en-GB', 'arabic ar']);
  expect(titles('it-IT')).toEqual(['hidden en-GB', 'english en-GB', 'both it-IT', 'arabic ar']);
  expect(titles('ar')).toEqual(['hidden en-GB', 'english en-GB', 'both en-GB', 'arabic ar']);
});

test('a language builds only its own published versions, at its own addresses', () => {
  expect(page('it-IT').posts.map((listed) => listed.path)).toEqual(['/it/posts/both-it-it/']);
  expect(page('ar').posts.map((listed) => listed.path)).toEqual(['/ar/posts/arabic-ar/']);
});

test('the versions of a post are in site-language order and leave out drafts', () => {
  expect(plan.versions.get('both')?.map((listed) => listed.language.locale)).toEqual([
    'en-GB',
    'it-IT',
  ]);
  expect(plan.versions.get('hidden')?.map((listed) => listed.language.locale)).toEqual(['en-GB']);
});
