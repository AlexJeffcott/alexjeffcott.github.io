import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { contentType, handler } from './serve.ts';

let root = '';
let fetchSite: (path: string) => Promise<Response>;

beforeAll(async () => {
  root = await mkdtemp(join(tmpdir(), 'site-'));
  await mkdir(join(root, 'about'));
  await Bun.write(join(root, 'index.html'), '<h1>home</h1>');
  await Bun.write(join(root, 'about/index.html'), '<h1>about</h1>');
  await Bun.write(join(root, '404.html'), '<h1>missing</h1>');
  await Bun.write(join(root, 'feed.xml'), '<feed/>');
  await Bun.write(join(root, 'style.css'), 'a{}');
  const handle = handler(root);
  fetchSite = (path) => handle(new Request(`http://localhost${path}`, { redirect: 'manual' }));
});

afterAll(() => rm(root, { recursive: true, force: true }));

test('a directory address serves its index.html', async () => {
  const response = await fetchSite('/about/');
  expect(response.status).toBe(200);
  expect(await response.text()).toBe('<h1>about</h1>');
});

test('the root serves index.html', async () => {
  expect(await (await fetchSite('/')).text()).toBe('<h1>home</h1>');
});

test('a directory address without a slash redirects to the slash', async () => {
  const response = await fetchSite('/about');
  expect(response.status).toBe(301);
  expect(response.headers.get('location')).toBe('/about/');
});

test('an unknown address returns 404.html with status 404', async () => {
  const response = await fetchSite('/nope/');
  expect(response.status).toBe(404);
  expect(await response.text()).toBe('<h1>missing</h1>');
});

test('an unknown address without a slash returns 404', async () => {
  expect((await fetchSite('/nope')).status).toBe(404);
});

test('a path that climbs out of the root returns 404', async () => {
  expect((await fetchSite('/%2e%2e/%2e%2e/etc/passwd')).status).toBe(404);
});

test('content types follow the file extension', async () => {
  expect(contentType('a/index.html')).toBe('text/html; charset=utf-8');
  expect(contentType('style.css')).toBe('text/css; charset=utf-8');
  expect(contentType('elements.js')).toBe('text/javascript; charset=utf-8');
  expect(contentType('feed.xml')).toBe('application/xml; charset=utf-8');
  expect(contentType('manifest.webmanifest')).toBe('application/manifest+json; charset=utf-8');
  expect(contentType('icons/icon-192.png')).toBe('image/png');
  expect((await fetchSite('/feed.xml')).headers.get('content-type')).toBe(
    'application/xml; charset=utf-8',
  );
});
