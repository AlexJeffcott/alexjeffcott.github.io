import type { ComponentChildren } from 'preact';
import type { LayoutProps } from '../types.ts';
import { Layout } from './Layout.tsx';

type Props = { layout: LayoutProps; heading: string; body: ComponentChildren };

export function TextPage({ layout, heading, body }: Props) {
  return (
    <Layout {...layout}>
      <h1>{heading}</h1>
      <div class="body">{body}</div>
    </Layout>
  );
}
