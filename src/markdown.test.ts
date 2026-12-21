import { expect, test } from 'bun:test';
import { render } from 'preact-render-to-string';
import { markdownToPreact } from './markdown.ts';

const html = (markdown: string) => render(markdownToPreact(markdown, 'sample'));

test('headings', () => {
  expect(html('# One\n\n## Two')).toBe('<h1>One</h1><h2>Two</h2>');
});

test('links', () => {
  expect(html('[a link](/x/)')).toBe('<p><a href="/x/">a link</a></p>');
});

test('inline code', () => {
  expect(html('use `a<b` here')).toBe('<p>use <code>a&lt;b</code> here</p>');
});

test('fenced code block escapes angle brackets', () => {
  const out = html('```ts\nconst a = 1 < 2;\n```');
  expect(out).toContain('1 &lt; 2');
  expect(out).not.toContain('1 < 2');
  expect(out.startsWith('<pre')).toBe(true);
});

test('lists', () => {
  expect(html('- one\n- two')).toBe('<ul><li>one</li><li>two</li></ul>');
  expect(html('1. one\n2. two')).toBe('<ol start="1"><li>one</li><li>two</li></ol>');
});

test('blockquote', () => {
  expect(html('> quoted')).toBe('<blockquote><p>quoted</p></blockquote>');
});

test('inline raw HTML shows as text', () => {
  const out = html('some <b>bold</b> text');
  expect(out).toContain('&lt;b>bold&lt;/b>');
  expect(out).not.toContain('<b>');
});

test('a raw HTML block throws and names the source', () => {
  expect(() => markdownToPreact('<div>raw</div>\n', 'my-post')).toThrow(
    'my-post: raw HTML blocks are not supported',
  );
});
