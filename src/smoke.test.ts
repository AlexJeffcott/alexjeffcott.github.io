import { Fragment, h } from 'preact';
import { expect, test } from 'bun:test';
import {
  checkAbout,
  checkFeed,
  checkHome,
  checkNotFound,
  checkPost,
  checkScript,
  checkStylesheet,
  decode,
  heading,
  postLinks,
  type Fetched,
} from './smoke.ts';
import { renderFeed } from './feed.ts';
import type { Post } from './types.ts';

const post = (address: string, title: string, published: string): Post => ({
  address,
  title,
  published,
  summary: 's',
  draft: false,
  body: h(Fragment, null),
});
const newer = post('newer', 'Newer & better', '2026-02-01');
const older = post('older', 'Older', '2026-01-01');
const published = [newer, older];
const base = 'https://example.github.io/';

const html = (body: string, status = 200, contentType = 'text/html; charset=utf-8'): Fetched => ({
  status,
  contentType,
  body,
});
const home = (links: string, lang = '<html lang="en-GB" dir="ltr">') =>
  html(`<!DOCTYPE html>${lang}<body><h1>x</h1>${links}</body></html>`);
const link = (p: Post) => `<a href="/posts/${p.address}/">${p.title.replace('&', '&amp;')}</a>`;

test('decode and parsers', () => {
  expect(decode('a &amp; b &lt;c&gt; &quot;d&quot; &#39;e&#x27;')).toBe(`a & b <c> "d" 'e'`);
  expect(postLinks(home(link(newer)).body)).toEqual([
    { href: '/posts/newer/', title: 'Newer & better' },
  ]);
  expect(heading('<h1>Hi &amp; bye</h1>')).toBe('Hi & bye');
  expect(heading('<p>none</p>')).toBeUndefined();
});

test('home passes with all published posts, newest first', () => {
  expect(checkHome(home(link(newer) + link(older)), published).ok).toBe(true);
});

test('home fails on wrong order, missing post, draft, status, type and lang', () => {
  expect(checkHome(home(link(older) + link(newer)), published).ok).toBe(false);
  expect(checkHome(home(link(newer)), published).ok).toBe(false);
  const draft = post('draft', 'Secret', '2026-03-01');
  expect(checkHome(home(link(draft) + link(newer) + link(older)), published).ok).toBe(false);
  expect(checkHome({ ...home(link(newer) + link(older)), status: 500 }, published).ok).toBe(false);
  expect(
    checkHome({ ...home(link(newer) + link(older)), contentType: 'text/plain' }, published).ok,
  ).toBe(false);
  expect(checkHome(home(link(newer) + link(older), '<html lang="en">'), published).ok).toBe(false);
});

test('post and about check the h1', () => {
  expect(checkPost(newer, html('<h1>Newer &amp; better</h1>')).ok).toBe(true);
  expect(checkPost(newer, html('<h1>Other</h1>')).ok).toBe(false);
  expect(checkPost(newer, html('<h1>Newer &amp; better</h1>', 404)).ok).toBe(false);
  expect(checkAbout(html('<h1>About</h1>'), { title: 'About', body: h(Fragment, null) }).ok).toBe(
    true,
  );
  expect(checkAbout(html('<h1>Nope</h1>'), { title: 'About', body: h(Fragment, null) }).ok).toBe(
    false,
  );
});

test('feed needs xml, one entry per post and absolute urls', () => {
  const xml = (body: string, status = 200): Fetched => html(body, status, 'application/xml');
  const feed = renderFeed(published, base, 'Site', 'Feed');
  expect(checkFeed(xml(feed), published, base).ok).toBe(true);
  expect(checkFeed(xml(renderFeed([newer], base, 'Site', 'Feed')), published, base).ok).toBe(false);
  expect(checkFeed(xml(feed), published, 'https://other.example/').ok).toBe(false);
  expect(checkFeed({ ...xml(feed), contentType: 'text/html' }, published, base).ok).toBe(false);
});

test('stylesheet and not found', () => {
  expect(checkStylesheet(html('', 200, 'text/css; charset=utf-8')).ok).toBe(true);
  expect(checkStylesheet(html('', 200, 'text/html')).ok).toBe(false);
  expect(checkStylesheet(html('', 404, 'text/css')).ok).toBe(false);
  expect(checkNotFound('/x/', html('<h1>Page not found</h1>', 404), 'Page not found').ok).toBe(
    true,
  );
  expect(checkNotFound('/x/', html('<h1>Page not found</h1>', 200), 'Page not found').ok).toBe(
    false,
  );
  expect(checkNotFound('/x/', html('<h1>Oops</h1>', 404), 'Page not found').ok).toBe(false);
});

test('script passes on a javascript content type and fails otherwise', () => {
  expect(checkScript(html('', 200, 'text/javascript; charset=utf-8')).ok).toBe(true);
  expect(checkScript(html('', 200, 'application/javascript')).ok).toBe(true);
  expect(checkScript(html('', 200, 'text/html')).ok).toBe(false);
  expect(checkScript(html('', 404, 'text/javascript')).ok).toBe(false);
});
