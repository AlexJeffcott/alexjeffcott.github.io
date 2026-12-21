import type { LayoutProps } from '../types.ts';
import { Layout } from './Layout.tsx';

type Props = {
  layout: LayoutProps;
  heading: string;
  publishedLabel: string;
  dateTime: string;
  dateLabel: string;
  html: string;
};

export function PostPage({ layout, heading, publishedLabel, dateTime, dateLabel, html }: Props) {
  return (
    <Layout {...layout}>
      <article>
        <h1>{heading}</h1>
        <p class="meta">
          {publishedLabel} <time datetime={dateTime}>{dateLabel}</time>
        </p>
        <div class="body" dangerouslySetInnerHTML={{ __html: html }} />
      </article>
    </Layout>
  );
}
