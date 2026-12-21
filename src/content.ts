import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { markdownToPreact } from './markdown.ts';
import type { Page, Post } from './types.ts';

export type Parsed = { data: Record<string, unknown>; body: string };

const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

export function parseFrontMatter(source: string): Parsed {
  const match = FRONT_MATTER.exec(source);
  if (match === null) throw new Error('Missing front matter');
  const data = Bun.YAML.parse(match[1] ?? '');
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new Error('Front matter must be a mapping');
  }
  return { data: data as Record<string, unknown>, body: match[2] ?? '' };
}

function text(data: Record<string, unknown>, key: string, address: string): string {
  const value = data[key];
  if (typeof value === 'string' && value !== '') return value;
  throw new Error(`${address}: front matter "${key}" must be a non-empty string`);
}

function day(data: Record<string, unknown>, address: string): string {
  const value = data.published;
  const iso = value instanceof Date ? value.toISOString().slice(0, 10) : value;
  if (typeof iso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  throw new Error(`${address}: front matter "published" must be YYYY-MM-DD`);
}

export function parsePost(address: string, source: string): Post {
  const { data, body } = parseFrontMatter(source);
  return {
    address,
    title: text(data, 'title', address),
    published: day(data, address),
    summary: text(data, 'summary', address),
    draft: data.draft === true,
    body: markdownToPreact(body, address),
  };
}

export function parsePage(source: string, name = 'about'): Page {
  const { data, body } = parseFrontMatter(source);
  return { title: text(data, 'title', name), body: markdownToPreact(body, name) };
}

export function publishedPosts(posts: Post[]): Post[] {
  return posts
    .filter((post) => !post.draft)
    .toSorted((a, b) => b.published.localeCompare(a.published));
}

export async function loadPosts(contentDir: string): Promise<Post[]> {
  const directory = join(contentDir, 'posts');
  const names = (await readdir(directory)).filter((name) => name.endsWith('.md'));
  return Promise.all(
    names.map(async (name) =>
      parsePost(name.slice(0, -3), await Bun.file(join(directory, name)).text()),
    ),
  );
}

export async function loadAbout(contentDir: string): Promise<Page> {
  return parsePage(await Bun.file(join(contentDir, 'about.md')).text(), 'about');
}
