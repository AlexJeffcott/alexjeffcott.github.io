const escape = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

export const absolute = (baseUrl: string, path: string): string =>
  new URL(path.slice(1), baseUrl).href;

export type FeedEntry = {
  title: string;
  url: string;
  published: string;
  summary: string;
  lang: string;
};

export type FeedFacts = {
  lang: string;
  title: string;
  author: string;
  homeUrl: string;
  feedUrl: string;
};

export function renderFeed(entries: FeedEntry[], facts: FeedFacts): string {
  const updated = entries[0] === undefined ? '1970-01-01' : entries[0].published;
  const items = entries
    .map((entry) =>
      [
        `<entry xml:lang="${escape(entry.lang)}">`,
        `<title>${escape(entry.title)}</title>`,
        `<link href="${escape(entry.url)}"/>`,
        `<id>${escape(entry.url)}</id>`,
        `<updated>${entry.published}T00:00:00Z</updated>`,
        `<summary>${escape(entry.summary)}</summary>`,
        '</entry>',
      ].join(''),
    )
    .join('');
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    `<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${escape(facts.lang)}">`,
    `<title>${escape(facts.title)}</title>`,
    `<link href="${escape(facts.homeUrl)}"/>`,
    `<link rel="self" href="${escape(facts.feedUrl)}"/>`,
    `<id>${escape(facts.homeUrl)}</id>`,
    `<updated>${updated}T00:00:00Z</updated>`,
    `<author><name>${escape(facts.author)}</name></author>`,
    items,
    '</feed>',
    '',
  ].join('\n');
}
