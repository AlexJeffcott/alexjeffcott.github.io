import { expect, test } from 'bun:test';
import { bundleElements, bundleWorker } from './bundle.ts';

test('the bundle defines copy-code, adds the speculation rules and writes no HTML strings', async () => {
  const script = await bundleElements();
  expect(script).toContain('copy-code');
  expect(script).toContain('customElements');
  expect(script).toContain('speculationrules');
  expect(script).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML/);
});

test('the elements bundle registers the service worker', async () => {
  expect(await bundleElements()).toContain('/sw.js');
});

test('the worker bundle is a classic script that handles fetch and keeps pages', async () => {
  const script = await bundleWorker();
  expect(script).not.toMatch(/^\s*(import|export)\b/m);
  expect(script).toContain('"fetch"');
  expect(script).toContain('pages-v1');
  expect(script).toContain('navigationPreload');
});
