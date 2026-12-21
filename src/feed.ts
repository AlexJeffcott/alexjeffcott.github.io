import type { Post } from './types.ts';

const escape = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

export function postUrl(baseUrl: string, address: string): string {
  return new URL(`posts/${address}/`, baseUrl).href;
}

export function renderFeed(
  posts: Post[],
  baseUrl: string,
  siteName: string,
  feedTitle: string,
): string {
  const feedUrl = new URL('feed.xml', baseUrl).href;
  const updated = posts[0] === undefined ? '1970-01-01' : posts[0].published;
  const entries = posts
    .map((post) => {
      const url = postUrl(baseUrl, post.address);
      return [
        '<entry>',
        `<title>${escape(post.title)}</title>`,
        `<link href="${escape(url)}"/>`,
        `<id>${escape(url)}</id>`,
        `<updated>${post.published}T00:00:00Z</updated>`,
        `<summary>${escape(post.summary)}</summary>`,
        '</entry>',
      ].join('');
    })
    .join('');
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    `<title>${escape(feedTitle)}</title>`,
    `<link href="${escape(baseUrl)}"/>`,
    `<link rel="self" href="${escape(feedUrl)}"/>`,
    `<id>${escape(baseUrl)}</id>`,
    `<updated>${updated}T00:00:00Z</updated>`,
    `<author><name>${escape(siteName)}</name></author>`,
    entries,
    '</feed>',
    '',
  ].join('\n');
}
