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

export function addSpeculationRules(doc: Document): void {
  const script = doc.createElement('script');
  script.type = 'speculationrules';
  script.textContent = JSON.stringify(SPECULATION_RULES);
  doc.head.append(script);
}
