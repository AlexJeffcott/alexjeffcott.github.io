import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { git, publish } from './publish.ts';

const identity = {
  GIT_AUTHOR_NAME: 'Test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'Test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
};
let base = '';
let bare = '';
let work = '';
let dist = '';
const saved = { ...process.env };

beforeAll(async () => {
  Object.assign(process.env, identity);
  base = await mkdtemp(join(tmpdir(), 'publish-'));
  bare = join(base, 'remote.git');
  work = join(base, 'work');
  dist = join(base, 'dist');
  await git(base, ['init', '--bare', '-b', 'main', bare]);
  await git(base, ['init', '-b', 'main', work]);
  await git(work, ['remote', 'add', 'origin', bare]);
  await Bun.write(join(work, 'source.txt'), 'source');
  await Bun.write(join(work, '.gitignore'), 'dist\n');
  await git(work, ['add', '-A']);
  await git(work, ['commit', '-m', 'Initial']);
  await Bun.write(join(work, 'untracked.txt'), 'untracked');
  await Bun.write(join(dist, 'index.html'), 'one');
  await Bun.write(join(dist, 'about/index.html'), 'about');
  await Bun.write(join(dist, '.nojekyll'), '');
});

afterAll(async () => {
  for (const key of Object.keys(identity)) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
  await rm(base, { recursive: true, force: true });
});

const snapshot = async () => ({
  branch: await git(work, ['rev-parse', '--abbrev-ref', 'HEAD']),
  head: await git(work, ['rev-parse', 'HEAD']),
  status: await git(work, ['status', '--porcelain']),
  staged: await git(work, ['diff', '--cached', '--name-only']),
  heads: await git(work, ['for-each-ref', 'refs/heads']),
});

test('publishes dist at the root, chains commits, skips unchanged, leaves the work repo alone', async () => {
  const before = await snapshot();

  const first = await publish(work, 'origin', dist);
  expect(first.pushed).toBe(true);
  expect(await git(bare, ['rev-parse', 'refs/heads/gh-pages'])).toBe(first.commit);
  const files = (await git(bare, ['ls-tree', '-r', '--name-only', 'gh-pages'])).split('\n');
  expect(files.toSorted()).toEqual(['.nojekyll', 'about/index.html', 'index.html']);
  expect(await git(bare, ['show', 'gh-pages:index.html'])).toBe('one');
  expect(await git(bare, ['log', '-1', '--format=%s', 'gh-pages'])).toMatch(/^Deploy [0-9a-f]+$/);

  await Bun.write(join(dist, 'index.html'), 'two');
  const second = await publish(work, 'origin', dist);
  expect(second.pushed).toBe(true);
  expect(await git(bare, ['rev-parse', 'gh-pages^'])).toBe(first.commit);
  expect(await git(bare, ['show', 'gh-pages:index.html'])).toBe('two');

  const lines: string[] = [];
  const log = console.log;
  console.log = (...args: unknown[]) => void lines.push(args.join(' '));
  const third = await publish(work, 'origin', dist).finally(() => (console.log = log));
  expect(third.pushed).toBe(false);
  expect(third.changed).toBe(false);
  expect(lines).toContain('nothing to deploy');
  expect(await git(bare, ['rev-parse', 'gh-pages'])).toBe(second.commit);

  const after = await snapshot();
  expect(after).toEqual({ ...before, status: after.status });
  expect(after.status).toBe('?? untracked.txt');
  expect(after.staged).toBe('');
  expect(after.heads).not.toContain('gh-pages');
});
