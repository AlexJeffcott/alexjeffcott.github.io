import type { LayoutProps } from '../types.ts';
import { Layout } from './Layout.tsx';

type Props = { layout: LayoutProps; heading: string; html: string };

export function TextPage({ layout, heading, html }: Props) {
  return (
    <Layout {...layout}>
      <h1>{heading}</h1>
      <div class="body" dangerouslySetInnerHTML={{ __html: html }} />
    </Layout>
  );
}
