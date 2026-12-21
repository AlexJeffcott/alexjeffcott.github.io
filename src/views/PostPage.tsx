import type { ComponentChildren } from 'preact';
import type { LayoutProps } from '../types.ts';
import { Layout } from './Layout.tsx';

type Props = {
  layout: LayoutProps;
  heading: string;
  publishedLabel: string;
  dateTime: string;
  dateLabel: string;
  body: ComponentChildren;
};

export function PostPage({ layout, heading, publishedLabel, dateTime, dateLabel, body }: Props) {
  return (
    <Layout {...layout}>
      <article>
        <h1>{heading}</h1>
        <p class="meta">
          {publishedLabel} <time datetime={dateTime}>{dateLabel}</time>
        </p>
        <div class="body">{body}</div>
      </article>
    </Layout>
  );
}
