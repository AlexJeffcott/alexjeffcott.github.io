import { render } from 'preact-render-to-string';
import { tokenRaceFramePath } from './html.ts';
import { absolute, renderFeed } from './feed.ts';
import { FAVICON, MANIFEST_PATH, renderManifest, TOUCH_ICON } from './manifest.ts';
import { planSite } from './plan.ts';
import { THEME_COLOURS } from './theme.ts';
import type {
  Alternate,
  Content,
  CurrentPage,
  Language,
  LanguageLink,
  LanguagePlan,
  LayoutProps,
  Listed,
  NotFoundBlock,
  PostItem,
  SitePlan,
} from './types.ts';
import { HomePage } from './views/HomePage.tsx';
import { NotFoundPage } from './views/NotFoundPage.tsx';
import { PostPage } from './views/PostPage.tsx';
import { TokenRaceFramePage } from './views/TokenRace.tsx';
import { TextPage } from './views/TextPage.tsx';

export const BASE_URL = 'https://alexjeffcott.github.io/';

export const formatDate = (locale: string, day: string): string =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${day}T00:00:00Z`),
  );

function languageName(reader: Language, written: Language): string {
  const code = new Intl.Locale(written.locale).language;
  return new Intl.DisplayNames([reader.locale], { type: 'language' }).of(code) ?? code;
}

type PageFacts = {
  current: CurrentPage;
  pageTitle: string;
  description?: string;
  publishedTime?: string;
  alternates: Alternate[];
  versionIn: (language: Language) => string;
};

function layoutFor(plan: SitePlan, page: LanguagePlan, facts: PageFacts): LayoutProps {
  const { language } = page;
  const { strings } = language;
  const languageLinks: LanguageLink[] = plan.languages
    .filter((other) => other.language !== language)
    .map((other) => ({
      label: other.language.strings.languageName,
      href: facts.versionIn(other.language),
      lang: other.language.locale,
      dir: other.language.dir,
    }));
  return {
    lang: language.locale,
    dir: language.dir,
    title:
      facts.pageTitle === strings.siteName
        ? facts.pageTitle
        : `${facts.pageTitle}${strings.titleSeparator}${strings.siteName}`,
    pageTitle: facts.pageTitle,
    siteName: strings.siteName,
    author: strings.author,
    description: facts.description,
    publishedTime: facts.publishedTime,
    stylesheetHref: '/style.css',
    scriptHref: '/elements.js',
    manifestHref: MANIFEST_PATH,
    themeColours: THEME_COLOURS,
    icon: FAVICON,
    touchIconHref: TOUCH_ICON.href,
    feedHref: page.feed,
    feedTitle: strings.feedTitle,
    alternates: facts.alternates,
    skipLabel: strings.skipToContent,
    navLabel: strings.navigationLabel,
    navItems: [
      { label: strings.home, href: page.home, current: facts.current === 'home' },
      { label: strings.about, href: page.about.path, current: facts.current === 'about' },
    ],
    languagesLabel: strings.languagesLabel,
    languageLinks,
  };
}

function alternatesOf(paths: { locale: string; path: string }[]): Alternate[] {
  const [first] = paths;
  if (first === undefined || paths.length < 2) return [];
  return [
    ...paths.map(({ locale, path }) => ({ hreflang: locale, href: absolute(BASE_URL, path) })),
    { hreflang: 'x-default', href: absolute(BASE_URL, first.path) },
  ];
}

const homeOf = (plan: SitePlan, language: Language): string =>
  plan.languages.find((page) => page.language === language)?.home ?? '/';

function toItem(page: LanguagePlan, listed: Listed): PostItem {
  const other = listed.language === page.language ? undefined : listed.language;
  return {
    href: listed.path,
    title: listed.version.title,
    dateTime: listed.version.published,
    dateLabel: formatDate(page.language.locale, listed.version.published),
    lang: other?.locale,
    dir: other?.dir,
    languageLabel:
      other === undefined
        ? undefined
        : page.language.strings.inLanguage(languageName(page.language, other)),
  };
}

const notFoundBlock = (page: LanguagePlan): NotFoundBlock => ({
  lang: page.language.locale,
  dir: page.language.dir,
  heading: page.language.strings.pageNotFound,
  body: page.language.strings.pageNotFoundBody,
  homeLabel: page.language.strings.backToHome,
  homeHref: page.home,
});

const document = (markup: string) => `<!DOCTYPE html>${markup}`;

const fileFor = (path: string): string => `${path.slice(1)}index.html`;

export type Site = Map<string, string>;

export function buildSite(content: Content): Site {
  const plan = planSite(content);
  const files: Site = new Map();
  const homes = plan.languages.map((page) => ({ locale: page.language.locale, path: page.home }));
  const abouts = plan.languages.map((page) => ({
    locale: page.language.locale,
    path: page.about.path,
  }));

  for (const page of plan.languages) {
    const { language } = page;
    const { strings } = language;
    files.set(
      fileFor(page.home),
      document(
        render(
          <HomePage
            layout={layoutFor(plan, page, {
              current: 'home',
              pageTitle: strings.siteName,
              description: strings.siteDescription,
              alternates: alternatesOf(homes),
              versionIn: (other) => homeOf(plan, other),
            })}
            heading={strings.siteName}
            postsHeading={strings.posts}
            emptyLabel={strings.noPosts}
            items={page.list.map((listed) => toItem(page, listed))}
          />,
        ),
      ),
    );

    for (const listed of page.posts) {
      const { version } = listed;
      const group = plan.versions.get(version.key) ?? [listed];
      files.set(
        fileFor(listed.path),
        document(
          render(
            <PostPage
              layout={layoutFor(plan, page, {
                current: 'post',
                pageTitle: version.title,
                description: version.summary,
                publishedTime: version.published,
                alternates: alternatesOf(
                  group.map((other) => ({ locale: other.language.locale, path: other.path })),
                ),
                versionIn: (other) =>
                  group.find((candidate) => candidate.language === other)?.path ??
                  homeOf(plan, other),
              })}
              heading={version.title}
              publishedBefore={strings.publishedOn.before}
              publishedAfter={strings.publishedOn.after}
              dateTime={version.published}
              dateLabel={formatDate(language.locale, version.published)}
              body={version.body}
            />,
          ),
        ),
      );
    }

    files.set(
      fileFor(page.about.path),
      document(
        render(
          <TextPage
            layout={layoutFor(plan, page, {
              current: 'about',
              pageTitle: page.about.page.title,
              alternates: alternatesOf(abouts),
              versionIn: (other) =>
                plan.languages.find((candidate) => candidate.language === other)?.about.path ?? '/',
            })}
            heading={page.about.page.title}
            body={page.about.page.body}
          />,
        ),
      ),
    );

    files.set(
      fileFor(tokenRaceFramePath(language.prefix)),
      document(
        render(
          <TokenRaceFramePage
            lang={language.locale}
            dir={language.dir}
            stylesheetHref="/style.css"
            scriptHref="/elements.js"
            strings={strings.tokenRace}
          />,
        ),
      ),
    );

    files.set(
      page.feed.slice(1),
      renderFeed(
        page.list.map((listed) => ({
          title: listed.version.title,
          url: absolute(BASE_URL, listed.path),
          published: listed.version.published,
          summary: listed.version.summary,
          lang: listed.language.locale,
        })),
        {
          lang: language.locale,
          title: strings.feedTitle,
          author: strings.author,
          homeUrl: absolute(BASE_URL, page.home),
          feedUrl: absolute(BASE_URL, page.feed),
        },
      ),
    );
  }

  const [primary, ...others] = plan.languages;
  if (primary === undefined) throw new Error('The site has no language');
  files.set(
    '404.html',
    document(
      render(
        <NotFoundPage
          layout={layoutFor(plan, primary, {
            current: 'none',
            pageTitle: primary.language.strings.pageNotFound,
            alternates: [],
            versionIn: (other) => homeOf(plan, other),
          })}
          primary={notFoundBlock(primary)}
          others={others.map(notFoundBlock)}
        />,
      ),
    ),
  );
  files.set(MANIFEST_PATH.slice(1), renderManifest(content.languages));
  files.set('.nojekyll', '');
  return files;
}
