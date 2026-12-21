export const CACHE = 'pages-v1';

export const keepable = (response: Response): boolean => response.ok && !response.redirected;

export type NetworkFirst = {
  request: Request;
  cache: Pick<Cache, 'match' | 'put'>;
  load: () => Promise<Response>;
  keep: (task: Promise<unknown>) => void;
};

export async function networkFirst({
  request,
  cache,
  load,
  keep,
}: NetworkFirst): Promise<Response> {
  const response = await load().catch(() => Response.error());
  if (response.type === 'error') return (await cache.match(request)) ?? response;
  if (keepable(response)) keep(cache.put(request, response.clone()));
  return response;
}

function sameOrigin(value: unknown, origin: string): string[] {
  if (typeof value !== 'string') return [];
  try {
    const url = new URL(value);
    url.hash = '';
    return url.origin === origin ? [url.href] : [];
  } catch {
    return [];
  }
}

export function urlsToKeep(message: unknown, origin: string): string[] {
  if (typeof message !== 'object' || message === null || !('keep' in message)) return [];
  const { keep } = message;
  if (!Array.isArray(keep)) return [];
  return [...new Set(keep.flatMap((value: unknown) => sameOrigin(value, origin)))];
}

export async function keepAll(
  urls: string[],
  cache: Pick<Cache, 'put'>,
  load: (url: string) => Promise<Response>,
): Promise<void> {
  await Promise.allSettled(
    urls.map(async (url) => {
      const response = await load(url);
      if (keepable(response)) await cache.put(url, response);
    }),
  );
}
