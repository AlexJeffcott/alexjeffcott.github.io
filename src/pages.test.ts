import { describe, expect, test } from 'bun:test';
import { nextBuildStep, REQUEST_AFTER_MS, type BuildWatch } from './pages.ts';

const target = 'aaa111';
const watch = (overrides: Partial<BuildWatch> = {}): BuildWatch => ({
  commit: target,
  pushed: true,
  requested: false,
  waitedMs: 0,
  ...overrides,
});

describe('a build of the target commit', () => {
  test('built is done', () => {
    expect(nextBuildStep({ commit: target, status: 'built' }, watch())).toBe('done');
  });

  test('errored is errored', () => {
    expect(nextBuildStep({ commit: target, status: 'errored' }, watch())).toBe('errored');
  });

  test('queued or building waits', () => {
    expect(nextBuildStep({ commit: target, status: 'queued' }, watch())).toBe('wait');
    expect(nextBuildStep({ commit: target, status: 'building' }, watch())).toBe('wait');
  });
});

describe('no build of the target commit yet', () => {
  const older = { commit: 'bbb222', status: 'built' };

  test('nothing pushed in this run requests a build at once, because none will start', () => {
    expect(nextBuildStep(older, watch({ pushed: false }))).toBe('request');
  });

  test('a fresh push waits for the build the push starts', () => {
    expect(nextBuildStep(older, watch({ waitedMs: REQUEST_AFTER_MS - 1 }))).toBe('wait');
  });

  test('a push with no build after the grace period requests one', () => {
    expect(nextBuildStep(older, watch({ waitedMs: REQUEST_AFTER_MS }))).toBe('request');
  });

  test('a build is requested only once', () => {
    expect(nextBuildStep(older, watch({ pushed: false, requested: true }))).toBe('wait');
  });

  test('an errored build of another commit does not stop the deploy', () => {
    expect(nextBuildStep({ commit: 'bbb222', status: 'errored' }, watch({ pushed: false }))).toBe(
      'request',
    );
  });

  test('no build at all requests one', () => {
    expect(nextBuildStep(null, watch({ pushed: false }))).toBe('request');
  });
});
