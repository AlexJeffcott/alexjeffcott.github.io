import type { LayoutProps, PostItem } from '../types.ts';
import { Layout } from './Layout.tsx';

type Props = {
  layout: LayoutProps;
  heading: string;
  postsHeading: string;
  emptyLabel: string;
  items: PostItem[];
};

export function HomePage({ layout, heading, postsHeading, emptyLabel, items }: Props) {
  return (
    <Layout {...layout}>
      <h1>{heading}</h1>
      <h2 class="label">{postsHeading}</h2>
      {items.length === 0 ? (
        <p>{emptyLabel}</p>
      ) : (
        <ul class="posts" role="list">
          {items.map((item) => (
            <li key={item.href}>
              <span class="entry">
                <a href={item.href} hreflang={item.lang} lang={item.lang} dir={item.dir}>
                  {item.title}
                </a>
                {item.languageLabel === undefined ? null : (
                  <>
                    {' '}
                    <span class="language">{item.languageLabel}</span>
                  </>
                )}
              </span>
              <time datetime={item.dateTime}>{item.dateLabel}</time>
            </li>
          ))}
        </ul>
      )}
    </Layout>
  );
}
