import { MANIFEST_PATH } from './manifest.ts';
import type { Direction } from './types.ts';

export type Fetched = { status: number; contentType: string; body: string };
export type Check = { name: string; ok: boolean; detail: string };

const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&#x27;': "'",
};

export const decode = (value: string): string =>
  value.replace(/&(?:amp|lt|gt|quot|#39|#x27);/g, (entity) => ENTITIES[entity] ?? entity);

export function verdict(name: string, problems: string[], detail = 'ok'): Check {
  return problems.length === 0
    ? { name, ok: true, detail }
    : { name, ok: false, detail: problems.join('; ') };
}

function statusAndType(res: Fetched, status: number, type: string): string[] {
  const problems: string[] = [];
  if (res.status !== status) problems.push(`status ${res.status}, expected ${status}`);
  if (!res.contentType.includes(type)) {
    problems.push(`content-type "${res.contentType}", expected ${type}`);
  }
  return problems;
}

export type Link = { href: string; title: string };

export function postLinks(html: string): Link[] {
  return [...html.matchAll(/<a href="((?:\/[a-z]{2,3})?\/posts\/[^"]+\/)"[^>]*>([^<]*)<\/a>/g)].map(
    (match) => ({ href: match[1] ?? '', title: decode(match[2] ?? '') }),
  );
}

export function heading(html: string): string | undefined {
  const match = /<h1[^>]*>([^<]*)<\/h1>/.exec(html);
  return match === null ? undefined : decode(match[1] ?? '');
}

export type HomeFacts = { path: string; lang: string; dir: Direction; links: Link[] };

export function checkHome(res: Fetched, facts: HomeFacts): Check {
  const problems = statusAndType(res, 200, 'text/html');
  const root = `<html lang="${facts.lang}" dir="${facts.dir}">`;
  if (!res.body.includes(root)) problems.push(`missing ${root}`);
  const manifest = `<link rel="manifest" href="${MANIFEST_PATH}"`;
  if (!res.body.includes(manifest)) problems.push(`missing ${manifest}`);
  const actual = postLinks(res.body).map((link) => `${link.href} ${link.title}`);
  const expected = facts.links.map((link) => `${link.href} ${link.title}`);
  if (actual.join('\n') !== expected.join('\n')) {
    problems.push(`post links [${actual.join(' | ')}], expected [${expected.join(' | ')}]`);
  }
  return verdict(facts.path, problems, `${expected.length} post links, newest first`);
}

export function checkHeading(path: string, res: Fetched, title: string): Check {
  const problems = statusAndType(res, 200, 'text/html');
  const actual = heading(res.body);
  if (actual !== title) problems.push(`h1 "${actual ?? 'none'}", expected "${title}"`);
  return verdict(path, problems, `h1 "${title}"`);
}

export function checkFeed(path: string, res: Fetched, urls: string[]): Check {
  const problems = statusAndType(res, 200, 'xml');
  const entries = res.body.match(/<entry[ >]/g)?.length ?? 0;
  if (entries !== urls.length) problems.push(`${entries} entries, expected ${urls.length}`);
  for (const url of urls) {
    if (!res.body.includes(`<id>${url}</id>`)) problems.push(`missing id ${url}`);
  }
  return verdict(path, problems, `${entries} entries with absolute urls`);
}

export const checkStylesheet = (res: Fetched): Check =>
  verdict('/style.css', statusAndType(res, 200, 'text/css'));

export const checkScript = (res: Fetched, path = '/elements.js'): Check =>
  verdict(path, statusAndType(res, 200, 'javascript'));

export function checkManifest(res: Fetched, expected: unknown): Check {
  const problems = statusAndType(res, 200, 'application/manifest+json');
  let actual: unknown;
  try {
    actual = JSON.parse(res.body);
  } catch {
    problems.push('body is not JSON');
  }
  const wanted: unknown = JSON.parse(JSON.stringify(expected));
  if (actual !== undefined && !Bun.deepEquals(actual, wanted)) {
    problems.push(`manifest ${JSON.stringify(actual)}, expected ${JSON.stringify(wanted)}`);
  }
  return verdict(MANIFEST_PATH, problems, 'matches the manifest built from content/');
}

export type FetchedBytes = { status: number; contentType: string; bytes: Uint8Array };

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

export function pngSize(bytes: Uint8Array): string | undefined {
  if (bytes.length < 24 || PNG_SIGNATURE.some((byte, index) => bytes[index] !== byte)) {
    return undefined;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return `${view.getUint32(16)}x${view.getUint32(20)}`;
}

export function checkIcon(path: string, res: FetchedBytes, sizes: string): Check {
  const problems = statusAndType({ ...res, body: '' }, 200, 'image/png');
  const actual = pngSize(res.bytes);
  if (actual !== sizes) problems.push(`PNG ${actual ?? 'unreadable'}, expected ${sizes}`);
  return verdict(path, problems, `PNG ${sizes}`);
}

export function checkNotFound(path: string, res: Fetched, messages: string[]): Check {
  const problems: string[] = [];
  if (res.status !== 404) problems.push(`status ${res.status}, expected 404`);
  for (const message of messages) {
    if (!res.body.includes(message)) problems.push(`body lacks "${message}"`);
  }
  return verdict(path, problems, `404 with ${messages.map((m) => `"${m}"`).join(', ')}`);
}

export function formatCheck(check: Check): string {
  return `${check.ok ? 'PASS' : 'FAIL'}  ${check.name}  ${check.detail}`;
}
