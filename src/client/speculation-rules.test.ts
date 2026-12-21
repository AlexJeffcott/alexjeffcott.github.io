import { expect, test } from 'bun:test';
import { SPECULATION_RULES } from './speculation-rules.ts';

test('the rules prerender same-site links on hover and leave the feed alone', () => {
  const [rule] = SPECULATION_RULES.prerender;
  expect(rule.eagerness).toBe('moderate');
  expect(rule.where.and).toContainEqual({ href_matches: '/*' });
  expect(rule.where.and).toContainEqual({ not: { href_matches: '/feed.xml' } });
});
