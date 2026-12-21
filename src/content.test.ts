import { describe, expect, test } from 'bun:test';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { render } from 'preact-render-to-string';
import {
  loadAbout,
  loadPosts,
  parseFrontMatter,
  parsePage,
  parsePost,
  publishedPosts,
} from './content.ts';

const source = (extra: string) =>
  `---\ntitle: A post\npublished: 2026-11-02\nsummary: Short.\n${extra}---\n\n<p>Body with <a href="/x/">a link</a>.</p>\n`;

const readSample = (src: string): string => `sample:${src}\n`;

describe('front matter', () => {
  test('parses YAML and splits the body', () => {
    const { data, body } = parseFrontMatter(source(''));
    expect(data.title).toBe('A post');
    expect(body).toContain('Body with');
  });

  test('rejects a file without front matter', () => {
    expect(() => parseFrontMatter('Just text')).toThrow('Missing front matter');
  });

  test('builds a post with the address, an ISO day and rendered HTML', () => {
    const post = parsePost('a-post', source(''), readSample);
    expect(post).toMatchObject({
      address: 'a-post',
      title: 'A post',
      published: '2026-11-02',
      draft: false,
    });
    expect(render(post.body)).toContain('<a href="/x/">a link</a>');
  });

  test('reads the draft flag', () => {
    expect(parsePost('a-post', source('draft: true\n'), readSample).draft).toBe(true);
  });

  test('rejects a missing title', () => {
    expect(() =>
      parsePost('a-post', '---\npublished: 2026-11-02\nsummary: s\n---\n', readSample),
    ).toThrow('title');
  });

  test('rejects a malformed date', () => {
    expect(() =>
      parsePost('a-post', '---\ntitle: t\npublished: soon\nsummary: s\n---\n', readSample),
    ).toThrow('published');
  });

  test('builds a page', () => {
    const page = parsePage(
      '---\ntitle: About\n---\n\n<p>Write this page.</p>\n',
      'about',
      readSample,
    );
    expect(page.title).toBe('About');
    expect(render(page.body).trim()).toBe('<p>Write this page.</p>');
  });
});

describe('published posts', () => {
  const posts = [
    parsePost('old', source(''), readSample),
    parsePost('draft', source('draft: true\n').replace('2026-11-02', '2026-12-20'), readSample),
    parsePost('new', source('').replace('2026-11-02', '2026-12-14'), readSample),
  ];

  test('excludes drafts', () => {
    expect(publishedPosts(posts).map((post) => post.address)).not.toContain('draft');
  });

  test('sorts newest first', () => {
    expect(publishedPosts(posts).map((post) => post.address)).toEqual(['new', 'old']);
  });

  test('does not change the input order', () => {
    publishedPosts(posts);
    expect(posts.map((post) => post.address)).toEqual(['old', 'draft', 'new']);
  });
});

describe('code samples on disk', () => {
  const front = '---\ntitle: T\npublished: 2026-11-02\nsummary: S\n---\n';
  const make = (post: string, about: string) => {
    const dir = mkdtempSync(join(tmpdir(), 'content-'));
    mkdirSync(join(dir, 'posts', 'p'), { recursive: true });
    writeFileSync(join(dir, 'posts', 'p', 'a.ts'), 'const a = 1;\n');
    writeFileSync(join(dir, 'posts', 'p.html'), front + post);
    writeFileSync(join(dir, 'about.html'), '---\ntitle: About\n---\n' + about);
    writeFileSync(join(dir, 'secret.txt'), 'secret\n');
    return dir;
  };

  test('a post resolves src relative to posts/', async () => {
    const dir = make('<code-sample src="p/a.ts"></code-sample>', '<p>x</p>');
    const [post] = await loadPosts(dir);
    expect(render(post!.body)).toContain('const a = 1;');
  });

  test('about resolves src relative to the content directory', async () => {
    const dir = make('<p>x</p>', '<code-sample src="posts/p/a.ts"></code-sample>');
    expect(render((await loadAbout(dir)).body)).toContain('const a = 1;');
  });

  test('refuses a src outside the content directory', async () => {
    const dir = make('<code-sample src="../../etc/passwd"></code-sample>', '<p>x</p>');
    const error = await loadPosts(dir).catch((caught: unknown) => caught);
    expect(String(error)).toContain('p: code sample "../../etc/passwd" is outside');
  });
});
