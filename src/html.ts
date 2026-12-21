import { Fragment, h, type ComponentChild, type VNode } from 'preact';
import { parseFragment, type DefaultTreeAdapterMap } from 'parse5';
import { strings } from './strings/en-GB.ts';

type Node = DefaultTreeAdapterMap['childNode'];
type Element = DefaultTreeAdapterMap['element'];

export type HtmlOptions = { source: string; readSample: (src: string) => string };

const URL_ATTRIBUTES = new Set(['href', 'src', 'action', 'formaction', 'data', 'xlink:href']);

const LAST_C0_CONTROL_OR_SPACE = 0x20;

function asUrlParserReadsIt(url: string): string {
  const joined = url.replace(/[\t\n\r]/g, '');
  let start = 0;
  while (start < joined.length && joined.charCodeAt(start) <= LAST_C0_CONTROL_OR_SPACE) start += 1;
  return joined.slice(start).toLowerCase();
}

function attributesOf(element: Element, source: string): Record<string, string> {
  const props: Record<string, string> = {};
  for (const attribute of element.attrs) {
    const name = attribute.prefix ? `${attribute.prefix}:${attribute.name}` : attribute.name;
    if (name.toLowerCase().startsWith('on')) {
      throw new Error(`${source}: event handler attribute "${name}" is not allowed`);
    }
    if (name === 'srcdoc') {
      throw new Error(`${source}: "srcdoc" is not allowed`);
    }
    if (URL_ATTRIBUTES.has(name) && asUrlParserReadsIt(attribute.value).startsWith('javascript:')) {
      throw new Error(`${source}: "javascript:" URL in "${name}" is not allowed`);
    }
    props[name] = attribute.value;
  }
  return props;
}

function codeSample(element: Element, options: HtmlOptions): VNode {
  const { source, readSample } = options;
  const src = element.attrs.find((attribute) => attribute.name === 'src')?.value ?? '';
  if (src === '') throw new Error(`${source}: <code-sample> needs a src`);
  for (const child of element.childNodes) {
    if (child.nodeName !== '#text' || (child as { value: string }).value.trim() !== '') {
      throw new Error(`${source}: <code-sample src="${src}"> must be empty`);
    }
  }
  const raw = readSample(src);
  const text = raw.endsWith('\n') ? raw.slice(0, -1) : raw;
  const dot = src.lastIndexOf('.');
  const slash = src.lastIndexOf('/');
  const extension = dot > slash + 1 ? src.slice(dot + 1) : '';
  const preProps: Record<string, string> = { tabindex: '0' };
  const copyProps: Record<string, string> = {
    'data-copied': strings.codeCopied,
    'data-failed': strings.copyFailed,
  };
  return h(
    'copy-code',
    copyProps,
    h('button', { type: 'button', hidden: true }, strings.copyCode),
    h(
      'pre',
      preProps,
      h('code', extension === '' ? null : { class: `language-${extension}` }, text),
    ),
    h('span', { role: 'status' }),
  );
}

function convert(node: Node, options: HtmlOptions): ComponentChild {
  if (node.nodeName === '#text') return (node as { value: string }).value;
  if (node.nodeName === '#comment') return null;
  if (!('tagName' in node)) throw new Error(`${options.source}: unexpected HTML node`);
  const element = node;
  const name = element.tagName;
  if (name === 'script') throw new Error(`${options.source}: <script> is not allowed`);
  if (name === 'style') {
    throw new Error(`${options.source}: <style> is not allowed; put CSS in public/style.css`);
  }
  if (name === 'code-sample') return codeSample(element, options);
  const props = attributesOf(element, options.source);
  const childNodes =
    name === 'template' && 'content' in element
      ? (element.content as { childNodes: Node[] }).childNodes
      : element.childNodes;
  return h(name, props, ...childNodes.map((child) => convert(child, options)));
}

export function htmlToPreact(html: string, options: HtmlOptions): VNode {
  const fragment = parseFragment(html);
  return h(Fragment, null, ...fragment.childNodes.map((child) => convert(child, options)));
}
