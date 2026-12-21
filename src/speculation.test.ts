import { expect, test } from 'bun:test';
import { h } from 'preact';
import { buildSite } from './site.tsx';
import { SPECULATION_RULES, scriptJson } from './speculation.ts';

const post = {
  address: 'a-post',
  title: 'A post',
  published: '2026-12-01',
  summary: 'Summary',
  draft: false,
  body: h('p', null, 'Body'),
};
const site = buildSite([post], { title: 'About', body: h('p', null, 'About') }, 'ltr');

const rulesIn = (html: string): unknown[] =>
  [...html.matchAll(/<script type="speculationrules">(.*?)<\/script>/g)].map((match): unknown =>
    JSON.parse(match[1] ?? ''),
  );

test('every HTML page carries the speculation rules once, as parseable JSON', () => {
  const pages = [...site.keys()].filter((path) => path.endsWith('.html'));
  expect(pages).toEqual(['index.html', 'posts/a-post/index.html', 'about/index.html', '404.html']);
  for (const path of pages) expect(rulesIn(site.get(path) ?? '')).toEqual([SPECULATION_RULES]);
});

test('the rules prerender same-site links on hover and leave the feed alone', () => {
  const [rule] = SPECULATION_RULES.prerender;
  expect(rule.eagerness).toBe('moderate');
  expect(rule.where.and).toContainEqual({ href_matches: '/*' });
  expect(rule.where.and).toContainEqual({ not: { href_matches: '/feed.xml' } });
});

test('script JSON cannot close its script element', () => {
  const json = scriptJson({ text: '</script><script>alert(1)</script>' });
  expect(json).not.toContain('<');
  expect(JSON.parse(json)).toEqual({ text: '</script><script>alert(1)</script>' });
});
