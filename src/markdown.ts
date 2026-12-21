import { Fragment, h, type ComponentChild, type VNode } from 'preact';

const REACT_ELEMENT = Symbol.for('react.transitional.element');
const REACT_FRAGMENT = Symbol.for('react.fragment');
const DROPPED_PROPS = new Set(['children', 'language']);

type ReactElement = { $$typeof: symbol; type: unknown; props: Record<string, unknown> };

const isElement = (node: unknown): node is ReactElement =>
  typeof node === 'object' && node !== null && (node as ReactElement).$$typeof === REACT_ELEMENT;

function convert(node: unknown, source: string): ComponentChild {
  if (node === null || node === undefined || typeof node === 'boolean') return null;
  if (typeof node === 'string' || typeof node === 'number') return node;
  if (Array.isArray(node)) return node.map((child) => convert(child, source));
  if (!isElement(node)) throw new Error(`${source}: unexpected markdown node`);
  if (node.type === 'html') throw new Error(`${source}: raw HTML blocks are not supported`);
  const children = [node.props.children].flat().map((child) => convert(child, source));
  if (node.type === REACT_FRAGMENT) return h(Fragment, null, ...children);
  if (typeof node.type !== 'string') throw new Error(`${source}: unexpected markdown element`);
  const props = Object.fromEntries(
    Object.entries(node.props).filter(([name]) => !DROPPED_PROPS.has(name)),
  );
  return h(node.type, props, ...children);
}

export function markdownToPreact(markdown: string, source: string): VNode {
  return h(Fragment, null, convert(Bun.markdown.react(markdown), source));
}
