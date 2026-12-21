import type { Strings } from './strings/types.ts';
import { THEME_COLOURS } from './theme.ts';
import type { Direction, Language } from './types.ts';

export const MANIFEST_PATH = '/manifest.webmanifest';
export const FAVICON = {
  href: '/icons/icon-192.png',
  sizes: '192x192',
  type: 'image/png',
} as const;
export const TOUCH_ICON = { href: '/icons/apple-touch-icon.png', sizes: '180x180' } as const;

export const ICONS = [
  { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
  { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
  { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
] as const;

export type LocalisedText = { value: string; lang: string; dir: Direction };

const subtag = (language: Language): string => new Intl.Locale(language.locale).language;

export function manifestKey(language: Language, languages: Language[]): string {
  const shared = languages.filter((other) => subtag(other) === subtag(language)).length > 1;
  return shared ? language.locale : subtag(language);
}

function localised(
  languages: Language[],
  pick: (strings: Strings) => string,
): Record<string, LocalisedText> | undefined {
  const [first, ...others] = languages;
  if (first === undefined) return undefined;
  const entries = others
    .filter((language) => pick(language.strings) !== pick(first.strings))
    .map((language): [string, LocalisedText] => [
      manifestKey(language, languages),
      { value: pick(language.strings), lang: language.locale, dir: language.dir },
    ]);
  return entries.length === 0 ? undefined : Object.fromEntries(entries);
}

export function appManifest(languages: Language[]) {
  const [first] = languages;
  if (first === undefined) throw new Error('The site has no language');
  return {
    id: '/',
    name: first.strings.siteName,
    name_localized: localised(languages, (strings) => strings.siteName),
    description: first.strings.siteDescription,
    description_localized: localised(languages, (strings) => strings.siteDescription),
    lang: first.locale,
    dir: first.dir,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: THEME_COLOURS.light,
    theme_color: THEME_COLOURS.light,
    icons: ICONS,
  };
}

export const renderManifest = (languages: Language[]): string =>
  `${JSON.stringify(appManifest(languages), null, 2)}\n`;
