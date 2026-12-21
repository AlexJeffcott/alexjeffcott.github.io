import { expect, test } from 'bun:test';
import { bundleElements } from './bundle.ts';

test('the bundle defines copy-code, adds the speculation rules and writes no HTML strings', async () => {
  const script = await bundleElements();
  expect(script).toContain('copy-code');
  expect(script).toContain('customElements');
  expect(script).toContain('speculationrules');
  expect(script).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML/);
});
