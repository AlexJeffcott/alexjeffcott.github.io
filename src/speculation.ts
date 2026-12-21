export const SPECULATION_RULES = {
  prerender: [
    {
      where: {
        and: [{ href_matches: '/*' }, { not: { href_matches: '/feed.xml' } }],
      },
      eagerness: 'moderate',
    },
  ],
} as const;

export const scriptJson = (value: unknown): string =>
  JSON.stringify(value).replaceAll('<', '\\u003c');
