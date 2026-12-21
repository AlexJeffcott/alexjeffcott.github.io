export const WORKER_URL = '/sw.js';

export function pageAndResources(win: Window): string[] {
  const page = new URL(win.location.href);
  page.hash = '';
  const resources = win.performance
    .getEntriesByType('resource')
    .map((entry) => entry.name)
    .filter((name) => new URL(name).origin === page.origin);
  return [page.href, ...resources];
}

export async function startServiceWorker(win: Window): Promise<void> {
  if (!('serviceWorker' in win.navigator)) return;
  const container = win.navigator.serviceWorker;
  const controlled = container.controller !== null;
  await container.register(WORKER_URL, { scope: '/' });
  if (controlled) return;
  const registration = await container.ready;
  registration.active?.postMessage({ keep: pageAndResources(win) });
}

export function startServiceWorkerAfterLoad(win: Window): void {
  const start = () => {
    startServiceWorker(win).catch(() => undefined);
  };
  if (win.document.readyState === 'complete') start();
  else win.addEventListener('load', start, { once: true });
}
