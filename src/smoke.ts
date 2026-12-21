import { postUrl } from './feed.ts';
import type { Page, Post } from './types.ts';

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

export function postLinks(html: string): { href: string; title: string }[] {
  return [...html.matchAll(/<a href="(\/posts\/[^"]+\/)"[^>]*>([^<]*)<\/a>/g)].map((match) => ({
    href: match[1] ?? '',
    title: decode(match[2] ?? ''),
  }));
}

export function heading(html: string): string | undefined {
  const match = /<h1[^>]*>([^<]*)<\/h1>/.exec(html);
  return match === null ? undefined : decode(match[1] ?? '');
}

export function checkHome(res: Fetched, published: Post[]): Check {
  const problems = statusAndType(res, 200, 'text/html');
  if (!res.body.includes('<html lang="en-GB" dir="ltr">')) {
    problems.push('missing <html lang="en-GB" dir="ltr">');
  }
  const actual = postLinks(res.body).map((link) => `${link.href} ${link.title}`);
  const expected = published.map((post) => `/posts/${post.address}/ ${post.title}`);
  if (actual.join('\n') !== expected.join('\n')) {
    problems.push(`post links [${actual.join(' | ')}], expected [${expected.join(' | ')}]`);
  }
  return verdict('/', problems, `${expected.length} post links, newest first`);
}

export function checkHeading(name: string, res: Fetched, title: string): Check {
  const problems = statusAndType(res, 200, 'text/html');
  const actual = heading(res.body);
  if (actual !== title) problems.push(`h1 "${actual ?? 'none'}", expected "${title}"`);
  return verdict(name, problems, `h1 "${title}"`);
}

export const checkPost = (post: Post, res: Fetched): Check =>
  checkHeading(`/posts/${post.address}/`, res, post.title);

export const checkAbout = (res: Fetched, about: Page): Check =>
  checkHeading('/about/', res, about.title);

export function checkFeed(res: Fetched, published: Post[], baseUrl: string): Check {
  const problems = statusAndType(res, 200, 'xml');
  const entries = res.body.match(/<entry>/g)?.length ?? 0;
  if (entries !== published.length) {
    problems.push(`${entries} entries, expected ${published.length}`);
  }
  for (const post of published) {
    const url = postUrl(baseUrl, post.address);
    if (!res.body.includes(`<id>${url}</id>`)) problems.push(`missing id ${url}`);
  }
  return verdict('/feed.xml', problems, `${entries} entries with absolute urls`);
}

export const checkStylesheet = (res: Fetched): Check =>
  verdict('/style.css', statusAndType(res, 200, 'text/css'));

export const checkScript = (res: Fetched): Check =>
  verdict('/elements.js', statusAndType(res, 200, 'javascript'));

export function checkNotFound(path: string, res: Fetched, message: string): Check {
  const problems: string[] = [];
  if (res.status !== 404) problems.push(`status ${res.status}, expected 404`);
  if (!res.body.includes(message)) problems.push(`body lacks "${message}"`);
  return verdict(path, problems, `404 with "${message}"`);
}

export function formatCheck(check: Check): string {
  return `${check.ok ? 'PASS' : 'FAIL'}  ${check.name}  ${check.detail}`;
}
