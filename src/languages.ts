import { CATALOGUES } from './strings/index.ts';
import type { Direction, Language } from './types.ts';

export function directionOf(locale: string): Direction {
  return new Intl.Locale(locale).getTextInfo().direction === 'rtl' ? 'rtl' : 'ltr';
}

function canonical(tag: string): string {
  try {
    return Intl.getCanonicalLocales(tag)[0] ?? '';
  } catch {
    return '';
  }
}

export function siteLanguages(tags: string[]): Language[] {
  if (tags.length === 0) throw new Error('site.yaml: "languages" lists no language');
  const prefixes = new Set<string>();
  return tags.map((tag, index) => {
    const expected = canonical(tag);
    if (expected !== tag) {
      throw new Error(
        `site.yaml: "${tag}" is not a canonical language tag${expected === '' ? '' : `; write "${expected}"`}`,
      );
    }
    const strings = CATALOGUES[tag];
    if (strings === undefined) {
      throw new Error(`site.yaml: no strings for "${tag}"; add src/strings/${tag}.ts`);
    }
    const prefix = index === 0 ? '/' : `/${new Intl.Locale(tag).language}/`;
    if (prefixes.has(prefix)) throw new Error(`site.yaml: two languages use the address ${prefix}`);
    prefixes.add(prefix);
    return { locale: tag, prefix, dir: directionOf(tag), strings };
  });
}
