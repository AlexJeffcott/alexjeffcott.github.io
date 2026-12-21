import type { Content, Language, LanguagePlan, Listed, PostVersion, SitePlan } from './types.ts';

export const postPath = (language: Language, address: string): string =>
  `${language.prefix}posts/${address}/`;

export const aboutPath = (language: Language): string => `${language.prefix}about/`;

export const feedPath = (language: Language): string => `${language.prefix}feed.xml`;

const newestFirst = (a: Listed, b: Listed): number =>
  b.version.published.localeCompare(a.version.published) ||
  a.version.key.localeCompare(b.version.key);

export function publishedVersions(content: Content): Map<string, Listed[]> {
  const order = (version: PostVersion) =>
    content.languages.findIndex((language) => language.locale === version.locale);
  const versions = new Map<string, Listed[]>();
  for (const version of content.posts
    .filter((post) => !post.draft)
    .toSorted((a, b) => order(a) - order(b))) {
    const language = content.languages[order(version)];
    if (language === undefined)
      throw new Error(`${version.key}: unknown language ${version.locale}`);
    const listed = { version, language, path: postPath(language, version.address) };
    versions.set(version.key, [...(versions.get(version.key) ?? []), listed]);
  }
  return versions;
}

export function planSite(content: Content): SitePlan {
  const versions = publishedVersions(content);
  const languages = content.languages.map((language): LanguagePlan => {
    const page = content.about.find((about) => about.locale === language.locale);
    if (page === undefined) throw new Error(`about/${language.locale}.html is missing`);
    const list = [...versions.values()]
      .flatMap((group) => {
        const shown = group.find((listed) => listed.language === language) ?? group[0];
        return shown === undefined ? [] : [shown];
      })
      .toSorted(newestFirst);
    return {
      language,
      home: language.prefix,
      feed: feedPath(language),
      about: { path: aboutPath(language), page },
      posts: list.filter((listed) => listed.language === language),
      list,
    };
  });
  return { languages, versions };
}
