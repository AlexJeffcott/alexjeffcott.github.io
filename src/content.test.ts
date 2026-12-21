import { describe, expect, test } from 'bun:test';
import { render } from 'preact-render-to-string';
import { parseFrontMatter, parsePage, parsePost, publishedPosts } from './content.ts';

const source = (extra: string) =>
  `---\ntitle: A post\npublished: 2026-11-02\nsummary: Short.\n${extra}---\n\nBody with [a link](/x/).\n`;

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
    const post = parsePost('a-post', source(''));
    expect(post).toMatchObject({
      address: 'a-post',
      title: 'A post',
      published: '2026-11-02',
      draft: false,
    });
    expect(render(post.body)).toContain('<a href="/x/">a link</a>');
  });

  test('reads the draft flag', () => {
    expect(parsePost('a-post', source('draft: true\n')).draft).toBe(true);
  });

  test('rejects a missing title', () => {
    expect(() => parsePost('a-post', '---\npublished: 2026-11-02\nsummary: s\n---\n')).toThrow(
      'title',
    );
  });

  test('rejects a malformed date', () => {
    expect(() => parsePost('a-post', '---\ntitle: t\npublished: soon\nsummary: s\n---\n')).toThrow(
      'published',
    );
  });

  test('builds a page', () => {
    const page = parsePage('---\ntitle: About\n---\n\nWrite this page.\n');
    expect(page.title).toBe('About');
    expect(render(page.body)).toBe('<p>Write this page.</p>');
  });
});

describe('published posts', () => {
  const posts = [
    parsePost('old', source('')),
    parsePost('draft', source('draft: true\n').replace('2026-11-02', '2026-12-20')),
    parsePost('new', source('').replace('2026-11-02', '2026-12-14')),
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
