import { CACHE, keepAll, networkFirst, urlsToKeep } from './network-first.ts';

type ExtendableEvent = Event & { waitUntil: (task: Promise<unknown>) => void };

type FetchEvent = ExtendableEvent & {
  request: Request;
  preloadResponse: Promise<Response | undefined>;
  respondWith: (response: Promise<Response>) => void;
};

type ExtendableMessageEvent = ExtendableEvent & { data: unknown };

type WorkerScope = {
  location: { origin: string };
  caches: CacheStorage;
  registration: Partial<Pick<ServiceWorkerRegistration, 'navigationPreload'>>;
  skipWaiting: () => Promise<void>;
  addEventListener: {
    (type: 'install' | 'activate', listener: (event: ExtendableEvent) => void): void;
    (type: 'fetch', listener: (event: FetchEvent) => void): void;
    (type: 'message', listener: (event: ExtendableMessageEvent) => void): void;
  };
};

const scope = self as unknown as WorkerScope;

async function dropOldCaches(): Promise<void> {
  const names = await scope.caches.keys();
  await Promise.all(
    names.filter((name) => name !== CACHE).map((name) => scope.caches.delete(name)),
  );
}

scope.addEventListener('install', (event) => {
  event.waitUntil(scope.skipWaiting());
});

scope.addEventListener('activate', (event) => {
  event.waitUntil(Promise.all([scope.registration.navigationPreload?.enable(), dropOldCaches()]));
});

scope.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== scope.location.origin) return;
  event.respondWith(
    scope.caches.open(CACHE).then((cache) =>
      networkFirst({
        request,
        cache,
        load: async () => (await event.preloadResponse) ?? fetch(request),
        keep: (task) => {
          event.waitUntil(task);
        },
      }),
    ),
  );
});

scope.addEventListener('message', (event) => {
  const urls = urlsToKeep(event.data, scope.location.origin);
  if (urls.length === 0) return;
  event.waitUntil(
    scope.caches.open(CACHE).then((cache) => keepAll(urls, cache, (url) => fetch(url))),
  );
});
