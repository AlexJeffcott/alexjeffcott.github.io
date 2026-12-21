import { stat } from 'node:fs/promises';
import { join, normalize, resolve as resolvePath, sep } from 'node:path';

export type Resolution =
  { kind: 'file'; path: string; status: number } | { kind: 'redirect'; location: string };

export async function resolve(root: string, pathname: string): Promise<Resolution> {
  const decoded = decodeURIComponent(pathname);
  const target = normalize(join(root, decoded));
  const notFound: Resolution = { kind: 'file', path: join(root, '404.html'), status: 404 };
  if (target !== root && !target.startsWith(root + sep)) return notFound;
  if (decoded.endsWith('/')) {
    const index = join(target, 'index.html');
    return (await Bun.file(index).exists()) ? { kind: 'file', path: index, status: 200 } : notFound;
  }
  const entry = await stat(target).catch(() => undefined);
  if (entry?.isFile()) return { kind: 'file', path: target, status: 200 };
  if (entry?.isDirectory() && (await Bun.file(join(target, 'index.html')).exists())) {
    return { kind: 'redirect', location: `${pathname}/` };
  }
  return notFound;
}

const TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  xml: 'application/xml; charset=utf-8',
  webmanifest: 'application/manifest+json; charset=utf-8',
  png: 'image/png',
};

export function contentType(path: string): string {
  return TYPES[path.split('.').pop() ?? ''] ?? 'application/octet-stream';
}

export function handler(root: string) {
  const absolute = resolvePath(root);
  return async (request: Request): Promise<Response> => {
    const { pathname } = new URL(request.url);
    const result = await resolve(absolute, pathname);
    if (result.kind === 'redirect') {
      return new Response(null, { status: 301, headers: { location: result.location } });
    }
    return new Response(Bun.file(result.path), {
      status: result.status,
      headers: { 'content-type': contentType(result.path) },
    });
  };
}
