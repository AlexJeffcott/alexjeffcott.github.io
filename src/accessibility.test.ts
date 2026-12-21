import { Fragment, h } from 'preact';
import { expect, test } from 'bun:test';
import { describeViolation, pagePaths, report, type Run } from './accessibility.ts';
import type { Post } from './types.ts';

const post = (address: string): Post => ({
  address,
  title: address,
  published: '2026-01-01',
  summary: 's',
  draft: false,
  body: h(Fragment, null),
});

test('pages: home, each post, about, then the missing address', () => {
  expect(pagePaths([post('b'), post('a')], '/no-such-page-x/')).toEqual([
    '/',
    '/posts/b/',
    '/posts/a/',
    '/about/',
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
