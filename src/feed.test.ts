import { Fragment, h } from 'preact';
import { expect, test } from 'bun:test';
import { postUrl, renderFeed } from './feed.ts';
import type { Post } from './types.ts';

const post = (address: string, title: string, published: string): Post => ({
  address,
  title,
  published,
  summary: 'S & T',
  draft: false,
  body: h(Fragment, null),
});

const base = 'https://alexjeffcott.github.io/';

test('post URLs are absolute and end in a slash', () => {
  expect(postUrl(base, 'first-post')).toBe('https://alexjeffcott.github.io/posts/first-post/');
});

test('the feed lists entries in the given order with absolute URLs', () => {
  const xml = renderFeed(
    [post('b', 'B', '2026-12-14'), post('a', 'A', '2026-11-02')],
    base,
    'Me',
    'T',
  );
  const hrefs = [...xml.matchAll(/<entry>.*?<link href="([^"]+)"/g)].map((match) => match[1]);
  expect(hrefs).toEqual([`${base}posts/b/`, `${base}posts/a/`]);
  expect(xml).toContain('<feed xmlns="http://www.w3.org/2005/Atom">');
  expect(xml).toContain(`<link rel="self" href="${base}feed.xml"/>`);
});

test('the feed escapes markup in text', () => {
  const xml = renderFeed([post('a', 'A <b> "q"', '2026-11-02')], base, 'Me', 'T');
  expect(xml).toContain('A &lt;b&gt; &quot;q&quot;');
  expect(xml).toContain('S &amp; T');
});

test('an empty feed has no entries', () => {
  const xml = renderFeed([], base, 'Me', 'T');
  expect(xml).not.toContain('<entry>');
  expect(xml.trimEnd().endsWith('</feed>')).toBe(true);
});
