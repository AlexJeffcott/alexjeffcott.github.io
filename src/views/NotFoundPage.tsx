import type { LayoutProps, NotFoundBlock } from '../types.ts';
import { Layout } from './Layout.tsx';

type Props = { layout: LayoutProps; primary: NotFoundBlock; others: NotFoundBlock[] };

export function NotFoundPage({ layout, primary, others }: Props) {
  return (
    <Layout {...layout}>
      <h1>{primary.heading}</h1>
      <p>{primary.body}</p>
      <p>
        <a href={primary.homeHref}>{primary.homeLabel}</a>
      </p>
      {others.map((block) => (
        <div key={block.lang} class="other-language" lang={block.lang} dir={block.dir}>
          <h2>{block.heading}</h2>
          <p>{block.body}</p>
          <p>
            <a href={block.homeHref}>{block.homeLabel}</a>
          </p>
        </div>
      ))}
    </Layout>
  );
}
