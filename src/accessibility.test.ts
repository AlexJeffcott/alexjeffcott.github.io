import { Fragment, h } from 'preact';
import { expect, test } from 'bun:test';
import { describeViolation, pagePaths, report, type Run } from './accessibility.ts';
import { siteLanguages } from './languages.ts';
import { planSite } from './plan.ts';
import type { PostVersion } from './types.ts';

const languages = siteLanguages(['en-GB', 'it-IT']);
const post = (key: string, locale: string, published: string): PostVersion => ({
  key,
  locale,
  address: key,
  title: key,
  published,
  summary: 's',
  draft: false,
  body: h(Fragment, null),
});

test("pages: each language's home, its posts and about, then the missing address", () => {
  const plan = planSite({
    languages,
    posts: [
      post('a', 'en-GB', '2026-01-01'),
      post('b', 'en-GB', '2026-02-01'),
      post('a', 'it-IT', '2026-01-01'),
    ],
    about: languages.map((language) => ({
      locale: language.locale,
      title: 'A',
      body: h(Fragment, null),
    })),
  });
  expect(pagePaths(plan, '/no-such-page-x/')).toEqual([
    '/',
    '/posts/b/',
    '/posts/a/',
    '/about/',
    '/it/',
    '/it/posts/a/',
    '/it/about/',
    '/no-such-page-x/',
  ]);
});

test('a violation names its rule, impact, help and every target', () => {
  const violation = {
    id: 'link-name',
    impact: 'serious',
    help: 'Links must have discernible text',
    nodes: [{ target: ['main a'] }, { target: ['iframe', 'a'] }],
  };
  expect(describeViolation(violation)).toBe(
    'link-name (serious): Links must have discernible text: main a, iframe a',
  );
});

const run = (path: string, browser: string, problems: string[] = []): Run => ({
  path,
  browser,
  scheme: 'light',
  problems,
});

test('a page passes when every run on it has no problems', () => {
  expect(report([run('/', 'chromium'), run('/', 'webkit')])).toEqual({
    ok: true,
    lines: ['PASS  /  2 runs, no violations'],
  });
});

test('a failing run fails the report and lists each problem under its page', () => {
  const result = report([
    run('/', 'chromium'),
    run('/about/', 'chromium', ['one', 'two']),
    run('/about/', 'firefox'),
  ]);
  expect(result.ok).toBe(false);
  expect(result.lines).toEqual([
    'PASS  /  1 runs, no violations',
    'FAIL  /about/  1 of 2 runs',
    '        chromium light  one',
    '        chromium light  two',
  ]);
});

test('no runs is a failure, not a pass', () => {
  expect(report([]).ok).toBe(false);
});
