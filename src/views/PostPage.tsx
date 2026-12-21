import type { ComponentChildren } from 'preact';
import type { LayoutProps } from '../types.ts';
import { Layout } from './Layout.tsx';

type Props = {
  layout: LayoutProps;
  heading: string;
  publishedBefore: string;
  publishedAfter: string;
  dateTime: string;
  dateLabel: string;
  body: ComponentChildren;
};

export function PostPage(props: Props) {
  return (
    <Layout {...props.layout}>
      <article class="body">
        <h1>{props.heading}</h1>
        <p class="meta">
          {props.publishedBefore}
          <time datetime={props.dateTime}>{props.dateLabel}</time>
          {props.publishedAfter}
        </p>
        {props.body}
      </article>
    </Layout>
  );
}
