import type { LayoutProps } from '../types.ts';
import { Layout } from './Layout.tsx';

type Props = {
  layout: LayoutProps;
  heading: string;
  body: string;
  homeLabel: string;
  homeHref: string;
};

export function NotFoundPage({ layout, heading, body, homeLabel, homeHref }: Props) {
  return (
    <Layout {...layout}>
      <h1>{heading}</h1>
      <p>{body}</p>
      <p>
        <a href={homeHref}>{homeLabel}</a>
      </p>
    </Layout>
  );
}
