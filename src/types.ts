import type { VNode } from 'preact';

export type Direction = 'ltr' | 'rtl';

export type PostMeta = {
  address: string;
  title: string;
  published: string;
  summary: string;
  draft: boolean;
};

export type Post = PostMeta & { body: VNode };

export type Page = { title: string; body: VNode };

export type CurrentPage = 'home' | 'about' | 'post' | 'none';

export type NavItem = { label: string; href: string; current: boolean };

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
  feedHref: string;
  feedTitle: string;
  skipLabel: string;
  navLabel: string;
  navItems: NavItem[];
};

export type PostItem = { href: string; title: string; dateTime: string; dateLabel: string };
