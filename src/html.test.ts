import { describe, expect, test } from 'bun:test';
import { render } from 'preact-render-to-string';
import { htmlToPreact } from './html.ts';

const noSamples = (src: string): string => {
  throw new Error(`unexpected sample ${src}`);
};
const html = (input: string, readSample: (src: string) => string = noSamples) =>
  render(htmlToPreact(input, { source: 'sample', readSample }));

test('headings', () => {
  expect(html('<h1>One</h1><h2>Two</h2>')).toBe('<h1>One</h1><h2>Two</h2>');
});

test('links', () => {
  expect(html('<p><a href="/x/">a link</a></p>')).toBe('<p><a href="/x/">a link</a></p>');
});

test('entities round-trip', () => {
  expect(html('<p>a &lt; b</p>')).toBe('<p>a &lt; b</p>');
});

test('lists', () => {
  expect(html('<ul><li>one</li><li>two</li></ul>')).toBe('<ul><li>one</li><li>two</li></ul>');
  expect(html('<ol><li>one</li></ol>')).toBe('<ol><li>one</li></ol>');
});

test('blockquote', () => {
  expect(html('<blockquote><p>quoted</p></blockquote>')).toBe(
    '<blockquote><p>quoted</p></blockquote>',
  );
});

test('custom element with attributes', () => {
  expect(html('<side-note role="note">aside</side-note>')).toBe(
    '<side-note role="note">aside</side-note>',
  );
});

test('void element', () => {
  expect(html('<img alt="" src="/x.png">')).toBe('<img alt src="/x.png"/>');
});

test('inline SVG keeps viewBox', () => {
  const out = html('<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"></circle></svg>');
  expect(out).toContain('viewBox="0 0 10 10"');
});

test('comments are dropped', () => {
  expect(html('<p>a</p><!-- hidden --><p>b</p>')).toBe('<p>a</p><p>b</p>');
});

test('a stray closing tag does not appear', () => {
  expect(html('<p>a</p></div>')).toBe('<p>a</p>');
});

describe('rejections', () => {
  const options = { source: 'my-post', readSample: noSamples };
  test('script', () => {
    expect(() => htmlToPreact('<script>1</script>', options)).toThrow('my-post: ');
  });
  test('event handler attribute', () => {
    expect(() => htmlToPreact('<p ONclick="x()">a</p>', options)).toThrow('my-post: ');
  });
  test('javascript: href', () => {
    expect(() => htmlToPreact('<a href="  JavaScript:alert(1)">a</a>', options)).toThrow(
      'my-post: ',
    );
  });
  test('javascript: split by a tab or newline, which the URL parser removes', () => {
    for (const href of ['java&#x09;script:x()', 'java\nscript:x()', 'java\rscript:x()']) {
      expect(() => htmlToPreact(`<a href="${href}">a</a>`, options)).toThrow('javascript:');
    }
  });
  test('javascript: after leading control characters, which the URL parser removes', () => {
    expect(() => htmlToPreact('<a href="&#x01; javascript:x()">a</a>', options)).toThrow(
      'javascript:',
    );
  });
  test('javascript: in object data', () => {
    expect(() => htmlToPreact('<object data="javascript:x()"></object>', options)).toThrow(
      'javascript:',
    );
  });
  test('srcdoc, which holds a whole document', () => {
    expect(() => htmlToPreact('<iframe srcdoc="<p>a</p>"></iframe>', options)).toThrow('srcdoc');
  });
  test('style, because Preact escapes its text and "&" breaks CSS nesting', () => {
    expect(() => htmlToPreact('<style>a { & b { color: red } }</style>', options)).toThrow(
      'public/style.css',
    );
  });
  test('a relative link is kept', () => {
    expect(render(htmlToPreact('<a href="javascript-notes/">a</a>', options))).toBe(
      '<a href="javascript-notes/">a</a>',
    );
  });
});

describe('code-sample', () => {
  const sample = (text: string) => () => text;
  const open =
    '<copy-code data-copied="Copied" data-failed="Copy failed"><button type="button" hidden>Copy code</button>';
  const close = '<span role="status"></span></copy-code>';

  test('escapes < and &, strips one trailing newline, adds class, tabindex, a hidden button and a status', () => {
    const out = html('<code-sample src="a/b.ts"></code-sample>', sample('1 < 2 && 3\n\n'));
    expect(out).toBe(
      `${open}<pre tabindex="0"><code class="language-ts">1 &lt; 2 &amp;&amp; 3\n</code></pre>${close}`,
    );
  });

  test('no class without an extension', () => {
    expect(html('<code-sample src="Makefile"></code-sample>', sample('x'))).toBe(
      `${open}<pre tabindex="0"><code>x</code></pre>${close}`,
    );
  });

  test('missing src throws', () => {
    expect(() => html('<code-sample></code-sample>', sample('x'))).toThrow('sample: ');
    expect(() => html('<code-sample src=""></code-sample>', sample('x'))).toThrow('sample: ');
  });

  test('non-empty content throws, whitespace is fine', () => {
    expect(() => html('<code-sample src="a.ts">code</code-sample>', sample('x'))).toThrow(
      'sample: ',
    );
    expect(html('<code-sample src="a.ts">\n </code-sample>', sample('x'))).toContain('<pre');
  });

  test('an error from readSample propagates', () => {
    const fail = () => {
      throw new Error('no such file');
    };
    expect(() => html('<code-sample src="a.ts"></code-sample>', fail)).toThrow('no such file');
  });
});
