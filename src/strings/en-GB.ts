export const strings = {
  locale: 'en-GB',
  siteName: 'Alex Jeffcott',
  siteDescription: 'Posts by Alex Jeffcott',
  navigationLabel: 'Site',
  titleSeparator: ' | ',
  home: 'Home',
  about: 'About',
  skipToContent: 'Skip to content',
  pageNotFound: 'Page not found',
  pageNotFoundBody: 'There is nothing at this address.',
  backToHome: 'Back to the home page',
  posts: 'Posts',
  noPosts: 'No posts yet.',
  publishedOn: 'Published on',
  feedTitle: 'Alex Jeffcott: all posts',
  feedLinkLabel: 'Feed',
  copyCode: 'Copy code',
  codeCopied: 'Copied',
  copyFailed: 'Copy failed',
} as const;

export type Strings = typeof strings;
