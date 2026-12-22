import { Fragment, h, type ComponentChild, type VNode } from 'preact';
import { parseFragment, type DefaultTreeAdapterMap } from 'parse5';
import type { Strings } from './strings/types.ts';
import { SlideShow } from './views/SlideShow.tsx';
import { TokenRace } from './views/TokenRace.tsx';

type Node = DefaultTreeAdapterMap['childNode'];
type Element = DefaultTreeAdapterMap['element'];

export type HtmlOptions = {
  source: string;
  readSample: (src: string) => string;
  strings: Strings;
  prefix: string;
};

export const tokenRaceFramePath = (prefix: string): string => `${prefix}token-race/`;

const URL_ATTRIBUTES = new Set(['href', 'src', 'action', 'formaction', 'data', 'xlink:href']);
const LEFT_TO_RIGHT = new Set(['code', 'kbd', 'samp', 'pre']);
const HEADING = /^h([1-6])$/;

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

function childrenOf(element: Element): Node[] {
  return element.tagName === 'template' && 'content' in element
    ? (element.content as { childNodes: Node[] }).childNodes
    : element.childNodes;
}

function* elementsIn(nodes: Node[]): Generator<Element> {
  for (const node of nodes) {
    if (!('tagName' in node)) continue;
    yield node;
    yield* elementsIn(childrenOf(node));
  }
}

const hasAttribute = (element: Element, name: string) =>
  element.attrs.some((attribute) => attribute.name === name);

function checkStructure(nodes: Node[], source: string): void {
  let level = 1;
  for (const element of elementsIn(nodes)) {
    const name = element.tagName;
    const heading = HEADING.exec(name);
    if (heading !== null) {
      const next = Number(heading[1]);
      if (next === 1) {
        throw new Error(`${source}: <h1> is not allowed; the page title is the only <h1>`);
      }
      if (next > level + 1) {
        throw new Error(
          `${source}: <h${next}> follows <h${level}>; a heading goes at most one level below the heading before it`,
        );
      }
      level = next;
    }
    if (name === 'img' && !hasAttribute(element, 'alt')) {
      throw new Error(`${source}: <img> needs an alt attribute; use alt="" for decoration`);
    }
    if (name === 'table' && ![...elementsIn(childrenOf(element))].some((e) => e.tagName === 'th')) {
      throw new Error(`${source}: <table> needs header cells (<th>)`);
    }
  }
}

function checkEmpty(element: Element, name: string): void {
  for (const child of element.childNodes) {
    if (child.nodeName !== '#text' || (child as { value: string }).value.trim() !== '') {
      throw new Error(`${name} must be empty`);
    }
  }
}

function tokenRace(element: Element, { source, strings, prefix }: HtmlOptions): ComponentChild {
  checkEmpty(element, `${source}: <token-race>`);
  return h(TokenRace, { strings: strings.tokenRace, frameHref: tokenRaceFramePath(prefix) });
}

function codeSample(element: Element, options: HtmlOptions): VNode {
  const { source, readSample, strings } = options;
  const src = element.attrs.find((attribute) => attribute.name === 'src')?.value ?? '';
  if (src === '') throw new Error(`${source}: <code-sample> needs a src`);
  checkEmpty(element, `${source}: <code-sample src="${src}">`);
  const raw = readSample(src);
  const text = raw.endsWith('\n') ? raw.slice(0, -1) : raw;
  const dot = src.lastIndexOf('.');
  const slash = src.lastIndexOf('/');
  const extension = dot > slash + 1 ? src.slice(dot + 1) : '';
  const preProps: Record<string, string> = { dir: 'ltr', tabindex: '0' };
  const copyProps: Record<string, string> = {
    role: 'figure',
    'aria-label': strings.codeSample(src.slice(slash + 1)),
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

function slideShow(element: Element, options: HtmlOptions): ComponentChild {
  const label = element.attrs.find((attribute) => attribute.name === 'aria-label')?.value ?? '';
  if (label === '') throw new Error(`${options.source}: <slide-show> needs an aria-label`);
  for (const child of element.childNodes) {
    const blank =
      child.nodeName === '#comment' ||
      (child.nodeName === '#text' && (child as { value: string }).value.trim() === '');
    if (!blank && child.nodeName !== 'figure') {
      throw new Error(`${options.source}: <slide-show> holds only <figure> elements`);
    }
  }
  return h(
    SlideShow,
    { label, strings: options.strings.slideShow },
    ...element.childNodes.map((child) => convert(child, options)),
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
  if (name === 'token-race') return tokenRace(element, options);
  if (name === 'slide-show') return slideShow(element, options);
  const props = attributesOf(element, options.source);
  if (LEFT_TO_RIGHT.has(name) && props.dir === undefined) props.dir = 'ltr';
  return h(name, props, ...childrenOf(element).map((child) => convert(child, options)));
}

export function htmlToPreact(html: string, options: HtmlOptions): VNode {
  const fragment = parseFragment(html);
  checkStructure(fragment.childNodes, options.source);
  return h(Fragment, null, ...fragment.childNodes.map((child) => convert(child, options)));
}
