import { expect, test } from 'bun:test';
import { absolute, renderFeed, type FeedEntry, type FeedFacts } from './feed.ts';

const base = 'https://alexjeffcott.github.io/';

const entry = (path: string, title: string, published: string, lang = 'it-IT'): FeedEntry => ({
  title,
  url: absolute(base, path),
  published,
  summary: 'S & T',
  lang,
});

const facts: FeedFacts = {
  lang: 'it-IT',
  title: 'T',
  author: 'Me',
  homeUrl: absolute(base, '/it/'),
  feedUrl: absolute(base, '/it/feed.xml'),
};

test('absolute addresses keep the path under the base', () => {
  expect(absolute(base, '/it/posts/primo-post/')).toBe(
    'https://alexjeffcott.github.io/it/posts/primo-post/',
  );
  expect(absolute(base, '/')).toBe(base);
});

test('the feed lists entries in the given order, each in its own language', () => {
  const xml = renderFeed(
    [entry('/posts/b/', 'B', '2026-12-14', 'en-GB'), entry('/it/posts/a/', 'A', '2026-11-02')],
    facts,
  );
  const entries = [...xml.matchAll(/<entry xml:lang="([^"]+)">.*?<link href="([^"]+)"/g)].map(
    (match) => [match[1], match[2]],
  );
  expect(entries).toEqual([
    ['en-GB', `${base}posts/b/`],
    ['it-IT', `${base}it/posts/a/`],
  ]);
  expect(xml).toContain('<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="it-IT">');
  expect(xml).toContain(`<link rel="self" href="${base}it/feed.xml"/>`);
  expect(xml).toContain(`<id>${base}it/</id>`);
  expect(xml).toContain('<updated>2026-12-14T00:00:00Z</updated>');
});

test('the feed escapes markup in text', () => {
  const xml = renderFeed([entry('/it/posts/a/', 'A <b> "q"', '2026-11-02')], facts);
  expect(xml).toContain('A &lt;b&gt; &quot;q&quot;');
  expect(xml).toContain('S &amp; T');
});

test('an empty feed has no entries', () => {
  const xml = renderFeed([], facts);
  expect(xml).not.toContain('<entry');
  expect(xml.trimEnd().endsWith('</feed>')).toBe(true);
});
