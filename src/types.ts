import type { VNode } from 'preact';
import type { Strings } from './strings/types.ts';

export type Direction = 'ltr' | 'rtl';

export type Language = { locale: string; prefix: string; dir: Direction; strings: Strings };

export type PostVersion = {
  key: string;
  locale: string;
  address: string;
  title: string;
  published: string;
  summary: string;
  draft: boolean;
  body: VNode;
};

export type PageVersion = { locale: string; title: string; body: VNode };

export type Content = { languages: Language[]; posts: PostVersion[]; about: PageVersion[] };

export type Listed = { version: PostVersion; language: Language; path: string };

export type LanguagePlan = {
  language: Language;
  home: string;
  feed: string;
  about: { path: string; page: PageVersion };
  posts: Listed[];
  list: Listed[];
};

export type SitePlan = { languages: LanguagePlan[]; versions: Map<string, Listed[]> };

export type CurrentPage = 'home' | 'about' | 'post' | 'none';

export type NavItem = { label: string; href: string; current: boolean };

export type LanguageLink = { label: string; href: string; lang: string; dir: Direction };

export type Alternate = { hreflang: string; href: string };

export type LayoutProps = {
  lang: string;
  dir: Direction;
  title: string;
  pageTitle: string;
  siteName: string;
  author: string;
  description: string | undefined;
  publishedTime: string | undefined;
  stylesheetHref: string;
  scriptHref: string;
  manifestHref: string;
  themeColours: { light: string; dark: string };
  icon: { href: string; sizes: string; type: string };
  touchIconHref: string;
  feedHref: string;
  feedTitle: string;
  alternates: Alternate[];
  skipLabel: string;
  navLabel: string;
  navItems: NavItem[];
  languagesLabel: string;
  languageLinks: LanguageLink[];
};

export type PostItem = {
  href: string;
  title: string;
  dateTime: string;
  dateLabel: string;
  lang: string | undefined;
  dir: Direction | undefined;
  languageLabel: string | undefined;
};

export type NotFoundBlock = {
  lang: string;
  dir: Direction;
  heading: string;
  body: string;
  homeLabel: string;
  homeHref: string;
};
