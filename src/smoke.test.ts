import { expect, test } from 'bun:test';
import { absolute, renderFeed } from './feed.ts';
import {
  checkFeed,
  checkHeading,
  checkHome,
  checkIcon,
  checkManifest,
  checkNotFound,
  checkScript,
  checkStylesheet,
  decode,
  heading,
  pngSize,
  postLinks,
  type Fetched,
  type HomeFacts,
  type Link,
} from './smoke.ts';

const base = 'https://example.github.io/';
const newer: Link = { href: '/posts/newer/', title: 'Newer & better' };
const older: Link = { href: '/it/posts/older/', title: 'Older' };
const facts: HomeFacts = { path: '/it/', lang: 'it-IT', dir: 'ltr', links: [newer, older] };

const html = (body: string, status = 200, contentType = 'text/html; charset=utf-8'): Fetched => ({
  status,
  contentType,
  body,
});
const MANIFEST_LINK = '<link rel="manifest" href="/manifest.webmanifest"/>';
const home = (links: string, root = '<html lang="it-IT" dir="ltr">', head = MANIFEST_LINK) =>
  html(`<!DOCTYPE html>${root}<head>${head}</head><body><h1>x</h1>${links}</body></html>`);
const link = (l: Link) =>
  `<a href="${l.href}" hreflang="en-GB" lang="en-GB">${l.title.replace('&', '&amp;')}</a>`;

test('decode and parsers', () => {
  expect(decode('a &amp; b &lt;c&gt; &quot;d&quot; &#39;e&#x27;')).toBe(`a & b <c> "d" 'e'`);
  expect(postLinks(home(link(newer) + link(older) + '<a href="/it/">Home</a>').body)).toEqual([
    newer,
    older,
  ]);
  expect(heading('<h1>Hi &amp; bye</h1>')).toBe('Hi & bye');
  expect(heading('<p>none</p>')).toBeUndefined();
});

test('home passes with the listed posts in order and the right language', () => {
  expect(checkHome(home(link(newer) + link(older)), facts).ok).toBe(true);
});

test('home fails on wrong order, a missing post, an extra post, status, type and language', () => {
  expect(checkHome(home(link(older) + link(newer)), facts).ok).toBe(false);
  expect(checkHome(home(link(newer)), facts).ok).toBe(false);
  const extra: Link = { href: '/posts/draft/', title: 'Secret' };
  expect(checkHome(home(link(extra) + link(newer) + link(older)), facts).ok).toBe(false);
  expect(checkHome({ ...home(link(newer) + link(older)), status: 500 }, facts).ok).toBe(false);
  expect(
    checkHome({ ...home(link(newer) + link(older)), contentType: 'text/plain' }, facts).ok,
  ).toBe(false);
  expect(
    checkHome(home(link(newer) + link(older), '<html lang="en-GB" dir="ltr">'), facts).ok,
  ).toBe(false);
  expect(
    checkHome(home(link(newer) + link(older), '<html lang="it-IT" dir="rtl">'), facts).ok,
  ).toBe(false);
});

test('home fails without the manifest link', () => {
  expect(checkHome(home(link(newer) + link(older), undefined, ''), facts).ok).toBe(false);
});

test('the manifest must be JSON of the manifest type and equal the built one', () => {
  const expected = { id: '/', name: 'A', name_localized: undefined, icons: [{ src: '/i.png' }] };
  const body = JSON.stringify({ id: '/', name: 'A', icons: [{ src: '/i.png' }] });
  const type = 'application/manifest+json; charset=utf-8';
  expect(checkManifest(html(body, 200, type), expected).ok).toBe(true);
  expect(checkManifest(html(body, 200, 'application/octet-stream'), expected).ok).toBe(false);
  expect(checkManifest(html(body, 404, type), expected).ok).toBe(false);
  expect(checkManifest(html('{', 200, type), expected).ok).toBe(false);
  expect(checkManifest(html(body, 200, type), { ...expected, name: 'B' }).ok).toBe(false);
});

test('an icon must be a PNG of its stated size', async () => {
  const bytes = new Uint8Array(
    await Bun.file(new URL('../public/icons/icon-192.png', import.meta.url)).arrayBuffer(),
  );
  expect(pngSize(bytes)).toBe('192x192');
  expect(pngSize(new Uint8Array(30))).toBeUndefined();
  const png = { status: 200, contentType: 'image/png', bytes };
  expect(checkIcon('/i.png', png, '192x192').ok).toBe(true);
  expect(checkIcon('/i.png', png, '512x512').ok).toBe(false);
  expect(checkIcon('/i.png', { ...png, contentType: 'text/html' }, '192x192').ok).toBe(false);
  expect(checkIcon('/i.png', { ...png, status: 404 }, '192x192').ok).toBe(false);
});

test('a page check compares the h1', () => {
  expect(checkHeading('/p/', html('<h1>Newer &amp; better</h1>'), 'Newer & better').ok).toBe(true);
  expect(checkHeading('/p/', html('<h1>Other</h1>'), 'Newer & better').ok).toBe(false);
  expect(checkHeading('/p/', html('<h1>Newer &amp; better</h1>', 404), 'Newer & better').ok).toBe(
    false,
  );
});

test('feed needs xml, one entry per listed post and absolute urls', () => {
  const urls = [absolute(base, newer.href), absolute(base, older.href)];
  const xml = (body: string): Fetched => html(body, 200, 'application/xml');
  const feedFacts = { lang: 'it-IT', title: 'F', author: 'A', homeUrl: base, feedUrl: base };
  const feed = renderFeed(
    urls.map((url) => ({ title: 't', url, published: '2026-01-01', summary: 's', lang: 'it-IT' })),
    feedFacts,
  );
  expect(checkFeed('/it/feed.xml', xml(feed), urls).ok).toBe(true);
  expect(checkFeed('/it/feed.xml', xml(feed), urls.slice(1)).ok).toBe(false);
  expect(checkFeed('/it/feed.xml', xml(feed), [...urls, `${base}posts/more/`]).ok).toBe(false);
  expect(checkFeed('/it/feed.xml', { ...xml(feed), contentType: 'text/html' }, urls).ok).toBe(
    false,
  );
});

test('stylesheet and not found', () => {
  expect(checkStylesheet(html('', 200, 'text/css; charset=utf-8')).ok).toBe(true);
  expect(checkStylesheet(html('', 200, 'text/html')).ok).toBe(false);
  expect(checkStylesheet(html('', 404, 'text/css')).ok).toBe(false);
  const both = '<h1>Page not found</h1><h2>Pagina non trovata</h2>';
  const messages = ['Page not found', 'Pagina non trovata'];
  expect(checkNotFound('/x/', html(both, 404), messages).ok).toBe(true);
  expect(checkNotFound('/x/', html(both, 200), messages).ok).toBe(false);
  expect(checkNotFound('/x/', html('<h1>Page not found</h1>', 404), messages).ok).toBe(false);
});

test('script passes on a javascript content type and fails otherwise', () => {
  expect(checkScript(html('', 200, 'text/javascript; charset=utf-8')).ok).toBe(true);
  expect(checkScript(html('', 200, 'application/javascript')).ok).toBe(true);
  expect(checkScript(html('', 200, 'text/html')).ok).toBe(false);
  expect(checkScript(html('', 404, 'text/javascript')).ok).toBe(false);
  expect(checkScript(html('', 200, 'text/javascript'), '/sw.js').name).toBe('/sw.js');
});
