import { readFileSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { isAbsolute, join, relative, resolve } from 'node:path';
import { htmlToPreact } from './html.ts';
import { siteLanguages } from './languages.ts';
import type { Content, Language, PageVersion, PostVersion } from './types.ts';

export type Parsed = { data: Record<string, unknown>; body: string };

const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;
const ADDRESS = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function parseFrontMatter(source: string): Parsed {
  const match = FRONT_MATTER.exec(source);
  if (match === null) throw new Error('Missing front matter');
  const data = Bun.YAML.parse(match[1] ?? '');
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new Error('Front matter must be a mapping');
  }
  return { data: data as Record<string, unknown>, body: match[2] ?? '' };
}

export function parseSiteConfig(source: string): string[] {
  const data: unknown = Bun.YAML.parse(source);
  const languages =
    typeof data === 'object' && data !== null && 'languages' in data ? data.languages : undefined;
  if (
    !Array.isArray(languages) ||
    !languages.every((tag): tag is string => typeof tag === 'string')
  ) {
    throw new Error('site.yaml: "languages" must be a list of language tags');
  }
  return languages;
}

function text(data: Record<string, unknown>, key: string, name: string): string {
  const value = data[key];
  if (typeof value === 'string' && value !== '') return value;
  throw new Error(`${name}: front matter "${key}" must be a non-empty string`);
}

function day(data: Record<string, unknown>, name: string): string {
  const value = data.published;
  const iso = value instanceof Date ? value.toISOString().slice(0, 10) : value;
  if (typeof iso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  throw new Error(`${name}: front matter "published" must be YYYY-MM-DD`);
}

function address(data: Record<string, unknown>, key: string, name: string): string {
  const value = data.address ?? key;
  if (typeof value === 'string' && ADDRESS.test(value)) return value;
  throw new Error(
    `${name}: address ${JSON.stringify(value) ?? '(none)'} must be lower-case letters and digits joined by single hyphens`,
  );
}

export type ReadSample = (src: string) => string;

export function parsePost(
  key: string,
  language: Language,
  source: string,
  readSample: ReadSample,
): PostVersion {
  const name = `posts/${key}/${language.locale}.html`;
  const { data, body } = parseFrontMatter(source);
  return {
    key,
    locale: language.locale,
    address: address(data, key, name),
    title: text(data, 'title', name),
    published: day(data, name),
    summary: text(data, 'summary', name),
    draft: data.draft === true,
    body: htmlToPreact(body, {
      source: name,
      readSample,
      strings: language.strings,
      prefix: language.prefix,
    }),
  };
}

export function parsePage(
  language: Language,
  source: string,
  name: string,
  readSample: ReadSample,
): PageVersion {
  const { data, body } = parseFrontMatter(source);
  return {
    locale: language.locale,
    title: text(data, 'title', name),
    body: htmlToPreact(body, {
      source: name,
      readSample,
      strings: language.strings,
      prefix: language.prefix,
    }),
  };
}

export function sampleReader(contentDir: string, fileDir: string, source: string): ReadSample {
  const root = resolve(contentDir);
  return (src) => {
    const path = resolve(fileDir, src);
    const inside = relative(root, path);
    if (inside === '' || inside.startsWith('..') || isAbsolute(inside)) {
      throw new Error(`${source}: code sample "${src}" is outside the content directory`);
    }
    return readFileSync(path, 'utf8');
  };
}

async function versionFiles(
  directory: string,
  name: string,
  languages: Language[],
): Promise<Map<Language, string>> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = new Map<Language, string>();
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const tag = entry.name.slice(0, -5);
    const language = languages.find((candidate) => candidate.locale === tag);
    if (language === undefined) {
      throw new Error(
        `${name}/${entry.name}: "${tag}" is not a site language (site.yaml lists ${languages.map((l) => l.locale).join(', ')}); put an HTML code sample in a subfolder`,
      );
    }
    files.set(language, join(directory, entry.name));
  }
  return files;
}

async function loadPosts(contentDir: string, languages: Language[]): Promise<PostVersion[]> {
  const directory = join(contentDir, 'posts');
  const entries = (await readdir(directory, { withFileTypes: true })).filter(
    (entry) => !entry.name.startsWith('.'),
  );
  const posts: PostVersion[] = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) {
      throw new Error(
        `posts/${entry.name}: a post is a folder, posts/<name>/<language>.html, not a file`,
      );
    }
    const folder = join(directory, entry.name);
    const files = await versionFiles(folder, `posts/${entry.name}`, languages);
    if (files.size === 0) throw new Error(`posts/${entry.name}: the folder holds no version`);
    for (const [language, path] of files) {
      const name = `posts/${entry.name}/${language.locale}.html`;
      posts.push(
        parsePost(
          entry.name,
          language,
          await Bun.file(path).text(),
          sampleReader(contentDir, folder, name),
        ),
      );
    }
  }
  return posts;
}

async function loadAbout(contentDir: string, languages: Language[]): Promise<PageVersion[]> {
  const folder = join(contentDir, 'about');
  const files = await versionFiles(folder, 'about', languages);
  return Promise.all(
    languages.map(async (language) => {
      const name = `about/${language.locale}.html`;
      const path = files.get(language);
      if (path === undefined) {
        throw new Error(`${name} is missing: every site language needs an About page`);
      }
      return parsePage(
        language,
        await Bun.file(path).text(),
        name,
        sampleReader(contentDir, folder, name),
      );
    }),
  );
}

export function checkAddresses(posts: PostVersion[]): void {
  const seen = new Map<string, string>();
  for (const post of posts) {
    const id = `${post.locale} ${post.address}`;
    const other = seen.get(id);
    if (other !== undefined) {
      throw new Error(
        `posts/${other} and posts/${post.key} both use the ${post.locale} address "${post.address}"`,
      );
    }
    seen.set(id, post.key);
  }
}

export async function loadContent(contentDir: string): Promise<Content> {
  const languages = siteLanguages(
    parseSiteConfig(await Bun.file(join(contentDir, 'site.yaml')).text()),
  );
  const posts = await loadPosts(contentDir, languages);
  checkAddresses(posts);
  return { languages, posts, about: await loadAbout(contentDir, languages) };
}
