import { describe, expect, test } from 'bun:test';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { render } from 'preact-render-to-string';
import { loadContent, parseFrontMatter, parsePage, parsePost, parseSiteConfig } from './content.ts';
import { siteLanguages } from './languages.ts';

const [english, italian] = siteLanguages(['en-GB', 'it-IT']);
if (english === undefined || italian === undefined) throw new Error('no languages');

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
});

describe('a post version', () => {
  test('takes its address from the folder, its language, an ISO day and rendered HTML', () => {
    const post = parsePost('a-post', english, source(''), readSample);
    expect(post).toMatchObject({
      key: 'a-post',
      locale: 'en-GB',
      address: 'a-post',
      title: 'A post',
      published: '2026-11-02',
      draft: false,
    });
    expect(render(post.body)).toContain('<a href="/x/">a link</a>');
  });

  test('takes its own address from the front matter', () => {
    expect(parsePost('a-post', italian, source('address: un-post\n'), readSample).address).toBe(
      'un-post',
    );
  });

  test.each(['Un-Post', 'un post', 'un--post', '-un', 'perché', 'a/b'])(
    'rejects the address %p',
    (value) => {
      expect(() =>
        parsePost('a-post', italian, source(`address: "${value}"\n`), readSample),
      ).toThrow('posts/a-post/it-IT.html: address');
    },
  );

  test('labels code samples in its own language', () => {
    const post = parsePost(
      'a-post',
      italian,
      source('').replace('<p>Body', '<code-sample src="a.ts"></code-sample><p>Body'),
      readSample,
    );
    expect(render(post.body)).toContain('aria-label="Esempio di codice: a.ts"');
  });

  test('reads the draft flag', () => {
    expect(parsePost('a-post', english, source('draft: true\n'), readSample).draft).toBe(true);
  });

  test('rejects a missing title', () => {
    expect(() =>
      parsePost('a-post', english, '---\npublished: 2026-11-02\nsummary: s\n---\n', readSample),
    ).toThrow('title');
  });

  test('rejects a malformed date', () => {
    expect(() =>
      parsePost('a-post', english, '---\ntitle: t\npublished: soon\nsummary: s\n---\n', readSample),
    ).toThrow('published');
  });

  test('builds a page', () => {
    const page = parsePage(
      english,
      '---\ntitle: About\n---\n\n<p>Write this page.</p>\n',
      'about',
      readSample,
    );
    expect(page).toMatchObject({ locale: 'en-GB', title: 'About' });
    expect(render(page.body).trim()).toBe('<p>Write this page.</p>');
  });
});

describe('site.yaml', () => {
  test('lists the languages in order', () => {
    expect(parseSiteConfig('languages:\n  - en-GB\n  - it-IT\n')).toEqual(['en-GB', 'it-IT']);
  });

  test.each(['languages: en-GB\n', 'other: 1\n', 'languages:\n  - 1\n'])('rejects %p', (yaml) => {
    expect(() => parseSiteConfig(yaml)).toThrow('site.yaml');
  });
});

describe('content on disk', () => {
  const front = (extra = '') => `---\ntitle: T\npublished: 2026-11-02\nsummary: S\n${extra}---\n`;
  const about = '---\ntitle: About\n---\n<p>x</p>';
  const make = (files: Record<string, string>) => {
    const dir = mkdtempSync(join(tmpdir(), 'content-'));
    const all: Record<string, string> = {
      'site.yaml': 'languages:\n  - en-GB\n  - it-IT\n',
      'about/en-GB.html': about,
      'about/it-IT.html': about,
      'secret.txt': 'secret\n',
      ...files,
    };
    for (const [path, text] of Object.entries(all)) {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), text);
    }
    return dir;
  };

  test('loads every version of every post, with samples beside the post', async () => {
    const dir = make({
      'posts/p/en-GB.html': `${front()}<code-sample src="a.ts"></code-sample>`,
      'posts/p/it-IT.html': `${front('address: q\n')}<p>x</p>`,
      'posts/p/a.ts': 'const a = 1;\n',
    });
    const content = await loadContent(dir);
    expect(content.languages.map((language) => language.locale)).toEqual(['en-GB', 'it-IT']);
    expect(
      content.posts.map((post) => `${post.key} ${post.locale} ${post.address}`).toSorted(),
    ).toEqual(['p en-GB p', 'p it-IT q']);
    const english = content.posts.find((post) => post.locale === 'en-GB');
    expect(render(english!.body)).toContain('const a = 1;');
    expect(content.about.map((page) => page.locale)).toEqual(['en-GB', 'it-IT']);
  });

  test('about resolves src relative to its folder', async () => {
    const dir = make({
      'posts/p/en-GB.html': `${front()}<p>x</p>`,
      'posts/p/a.ts': 'const a = 1;\n',
      'about/en-GB.html':
        '---\ntitle: About\n---\n<code-sample src="../posts/p/a.ts"></code-sample>',
    });
    const content = await loadContent(dir);
    expect(render(content.about[0]!.body)).toContain('const a = 1;');
  });

  const refusal = async (files: Record<string, string>) =>
    String(await loadContent(make(files)).catch((caught: unknown) => caught));

  test('refuses a src outside the content directory', async () => {
    expect(
      await refusal({
        'posts/p/en-GB.html': `${front()}<code-sample src="../../../etc/passwd"></code-sample>`,
      }),
    ).toContain('posts/p/en-GB.html: code sample "../../../etc/passwd" is outside');
  });

  test('refuses an HTML file not named for a site language', async () => {
    expect(
      await refusal({
        'posts/p/en-GB.html': `${front()}<p>x</p>`,
        'posts/p/it-it.html': `${front()}<p>x</p>`,
      }),
    ).toContain('posts/p/it-it.html: "it-it" is not a site language');
  });

  test('refuses a post written as a file instead of a folder', async () => {
    expect(await refusal({ 'posts/p.html': `${front()}<p>x</p>` })).toContain(
      'posts/p.html: a post is a folder',
    );
  });

  test('refuses a post folder with no version', async () => {
    expect(await refusal({ 'posts/p/a.ts': 'x' })).toContain(
      'posts/p: the folder holds no version',
    );
  });

  test('refuses a site language with no About page', async () => {
    const dir = make({ 'posts/p/en-GB.html': `${front()}<p>x</p>` });
    writeFileSync(join(dir, 'site.yaml'), 'languages:\n  - en-GB\n  - it-IT\n  - ar\n');
    expect(String(await loadContent(dir).catch((caught: unknown) => caught))).toContain(
      'about/ar.html is missing',
    );
  });

  test('refuses two posts with one address in one language', async () => {
    expect(
      await refusal({
        'posts/p/it-IT.html': `${front('address: same\n')}<p>x</p>`,
        'posts/q/it-IT.html': `${front('address: same\n')}<p>x</p>`,
      }),
    ).toContain('both use the it-IT address "same"');
  });

  test('allows one address in two languages', async () => {
    const dir = make({
      'posts/p/en-GB.html': `${front()}<p>x</p>`,
      'posts/p/it-IT.html': `${front()}<p>x</p>`,
    });
    expect((await loadContent(dir)).posts).toHaveLength(2);
  });
});
