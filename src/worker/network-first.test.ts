import { expect, test } from 'bun:test';
import { keepable, keepAll, networkFirst, urlsToKeep } from './network-first.ts';

const URL_A = 'https://example.test/posts/a/';

function fakeCache(seed: Record<string, string> = {}) {
  const stored = new Map(Object.entries(seed).map(([url, body]) => [url, new Response(body)]));
  return {
    stored,
    match: (request: RequestInfo | URL) => {
      const key = request instanceof Request ? request.url : String(request);
      return Promise.resolve(stored.get(key)?.clone());
    },
    put: async (request: RequestInfo | URL, response: Response) => {
      const key = request instanceof Request ? request.url : String(request);
      stored.set(key, new Response(await response.text(), response));
    },
  };
}

async function run(
  load: () => Promise<Response>,
  cache = fakeCache(),
): Promise<{ response: Response; tasks: Promise<unknown>[] }> {
  const tasks: Promise<unknown>[] = [];
  const response = await networkFirst({
    request: new Request(URL_A),
    cache,
    load,
    keep: (task) => tasks.push(task),
  });
  await Promise.all(tasks);
  return { response, tasks };
}

test('a network answer is returned and kept', async () => {
  const cache = fakeCache({ [URL_A]: 'old' });
  const { response } = await run(() => Promise.resolve(new Response('new')), cache);
  expect(await response.text()).toBe('new');
  expect(await cache.stored.get(URL_A)?.text()).toBe('new');
});

test('when the network throws, the kept copy is returned', async () => {
  const cache = fakeCache({ [URL_A]: 'kept' });
  const { response } = await run(() => Promise.reject(new TypeError('offline')), cache);
  expect(await response.text()).toBe('kept');
});

test('when the network gives an error response, the kept copy is returned', async () => {
  const cache = fakeCache({ [URL_A]: 'kept' });
  const { response } = await run(() => Promise.resolve(Response.error()), cache);
  expect(await response.text()).toBe('kept');
});

test('when the network fails and nothing is kept, the answer is a network error', async () => {
  const { response } = await run(() => Promise.reject(new TypeError('offline')));
  expect(response.type).toBe('error');
});

test('a not-found or redirected answer is returned but not kept', async () => {
  const cache = fakeCache({ [URL_A]: 'kept' });
  const { response, tasks } = await run(
    () => Promise.resolve(new Response('missing', { status: 404 })),
    cache,
  );
  expect(response.status).toBe(404);
  expect(tasks).toHaveLength(0);
  expect(await cache.stored.get(URL_A)?.text()).toBe('kept');
  const redirected = new Response('moved');
  Object.defineProperty(redirected, 'redirected', { value: true });
  expect(keepable(redirected)).toBe(false);
  expect(keepable(new Response('ok'))).toBe(true);
});

test('only same-origin addresses are kept, once each, without their fragment', () => {
  const origin = 'https://example.test';
  expect(
    urlsToKeep(
      {
        keep: [
          `${URL_A}#top`,
          URL_A,
          'https://example.test/style.css',
          'https://elsewhere.test/x.js',
          'not a url',
          42,
        ],
      },
      origin,
    ),
  ).toEqual([URL_A, 'https://example.test/style.css']);
  expect(urlsToKeep(null, origin)).toEqual([]);
  expect(urlsToKeep({ keep: 'x' }, origin)).toEqual([]);
  expect(urlsToKeep('keep', origin)).toEqual([]);
});

test('keepAll keeps each good answer and skips failures', async () => {
  const cache = fakeCache();
  await keepAll(
    ['https://example.test/a', 'https://example.test/b', 'https://example.test/c'],
    cache,
    (url) => {
      if (url.endsWith('/a')) return Promise.resolve(new Response('a'));
      if (url.endsWith('/b')) return Promise.reject(new TypeError('offline'));
      return Promise.resolve(new Response('missing', { status: 404 }));
    },
  );
  expect([...cache.stored.keys()]).toEqual(['https://example.test/a']);
});
