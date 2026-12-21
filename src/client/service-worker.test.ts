import { expect, test } from 'bun:test';
import { startServiceWorker, WORKER_URL } from './service-worker.ts';

function fakeWindow(controlled: boolean) {
  const registered: [string, RegistrationOptions | undefined][] = [];
  const posted: unknown[] = [];
  const container = {
    controller: controlled ? {} : null,
    register: (url: string, options?: RegistrationOptions) => {
      registered.push([url, options]);
      return Promise.resolve({});
    },
    ready: Promise.resolve({ active: { postMessage: (message: unknown) => posted.push(message) } }),
  };
  const win = {
    navigator: { serviceWorker: container },
    location: { href: 'https://example.test/posts/a/#part' },
    performance: {
      getEntriesByType: () => [
        { name: 'https://example.test/style.css' },
        { name: 'https://example.test/elements.js' },
        { name: 'https://fonts.elsewhere.test/x.woff2' },
      ],
    },
  } as unknown as Window;
  return { win, registered, posted };
}

test('the first page registers the worker for the whole site and asks it to keep the page', async () => {
  const { win, registered, posted } = fakeWindow(false);
  await startServiceWorker(win);
  expect(registered).toEqual([[WORKER_URL, { scope: '/' }]]);
  expect(posted).toEqual([
    {
      keep: [
        'https://example.test/posts/a/',
        'https://example.test/style.css',
        'https://example.test/elements.js',
      ],
    },
  ]);
});

test('a page the worker already controls asks for nothing, as the worker keeps what it fetches', async () => {
  const { win, registered, posted } = fakeWindow(true);
  await startServiceWorker(win);
  expect(registered).toHaveLength(1);
  expect(posted).toEqual([]);
});

test('a browser without service workers is left alone', async () => {
  const win = { navigator: {} } as unknown as Window;
  await startServiceWorker(win);
});
