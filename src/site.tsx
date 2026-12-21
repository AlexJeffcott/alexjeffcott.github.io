import { render } from 'preact-render-to-string';
import { renderFeed } from './feed.ts';
import { publishedPosts } from './content.ts';
import { strings } from './strings/en-GB.ts';
import type { CurrentPage, Direction, LayoutProps, Page, Post, PostItem } from './types.ts';
import { HomePage } from './views/HomePage.tsx';
import { NotFoundPage } from './views/NotFoundPage.tsx';
import { PostPage } from './views/PostPage.tsx';
import { TextPage } from './views/TextPage.tsx';

export const BASE_URL = 'https://alexjeffcott.github.io/';

const dateFormat = new Intl.DateTimeFormat(strings.locale, { dateStyle: 'long', timeZone: 'UTC' });

export const formatDate = (day: string) => dateFormat.format(new Date(`${day}T00:00:00Z`));

type PageFacts = { description?: string; publishedTime?: string };

function layoutFor(
  direction: Direction,
  current: CurrentPage,
  pageTitle: string,
  facts: PageFacts = {},
): LayoutProps {
  return {
    lang: strings.locale,
    dir: direction,
    title:
      pageTitle === strings.siteName
        ? pageTitle
        : `${pageTitle}${strings.titleSeparator}${strings.siteName}`,
    pageTitle,
    siteName: strings.siteName,
    author: strings.author,
    description: facts.description,
    publishedTime: facts.publishedTime,
    stylesheetHref: '/style.css',
    scriptHref: '/elements.js',
    feedHref: '/feed.xml',
    feedTitle: strings.feedTitle,
    skipLabel: strings.skipToContent,
    navLabel: strings.navigationLabel,
    navItems: [
      { label: strings.home, href: '/', current: current === 'home' },
      { label: strings.about, href: '/about/', current: current === 'about' },
    ],
  };
}

const toItem = (post: Post): PostItem => ({
  href: `/posts/${post.address}/`,
  title: post.title,
  dateTime: post.published,
  dateLabel: formatDate(post.published),
});

const document = (markup: string) => `<!DOCTYPE html>${markup}`;

export type Site = Map<string, string>;

export function buildSite(posts: Post[], about: Page, direction: Direction): Site {
  const published = publishedPosts(posts);
  const files: Site = new Map();
  files.set(
    'index.html',
    document(
      render(
        <HomePage
          layout={layoutFor(direction, 'home', strings.siteName, {
            description: strings.siteDescription,
          })}
          heading={strings.siteName}
          postsHeading={strings.posts}
          emptyLabel={strings.noPosts}
          items={published.map(toItem)}
        />,
      ),
    ),
  );
  for (const post of published) {
    files.set(
      `posts/${post.address}/index.html`,
      document(
        render(
          <PostPage
            layout={layoutFor(direction, 'post', post.title, {
              description: post.summary,
              publishedTime: post.published,
            })}
            heading={post.title}
            publishedLabel={strings.publishedOn}
            dateTime={post.published}
            dateLabel={formatDate(post.published)}
            body={post.body}
          />,
        ),
      ),
    );
  }
  files.set(
    'about/index.html',
    document(
      render(
        <TextPage
          layout={layoutFor(direction, 'about', about.title)}
          heading={about.title}
          body={about.body}
        />,
      ),
    ),
  );
  files.set(
    '404.html',
    document(
      render(
        <NotFoundPage
          layout={layoutFor(direction, 'none', strings.pageNotFound)}
          heading={strings.pageNotFound}
          body={strings.pageNotFoundBody}
          homeLabel={strings.backToHome}
          homeHref="/"
        />,
      ),
    ),
  );
  files.set('feed.xml', renderFeed(published, BASE_URL, strings.siteName, strings.feedTitle));
  files.set('.nojekyll', '');
  return files;
}
