import { expect, test } from 'bun:test';
import { siteLanguages } from './languages.ts';
import { appManifest, ICONS, manifestKey, renderManifest, TOUCH_ICON } from './manifest.ts';
import { THEME_COLOURS } from './theme.ts';
import type { Language } from './types.ts';

const languages = siteLanguages(['en-GB', 'it-IT', 'ar']);

test('the app is the whole site, opens at the top and shows in its own window', () => {
  const manifest = appManifest(languages);
  expect(manifest).toMatchObject({
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    name: 'Alex Jeffcott',
    description: 'Posts by Alex Jeffcott',
    lang: 'en-GB',
    dir: 'ltr',
    background_color: THEME_COLOURS.light,
    theme_color: THEME_COLOURS.light,
  });
});

test('other languages describe the app with their own language and direction', () => {
  expect(appManifest(languages).description_localized).toEqual({
    it: { value: 'Articoli di Alex Jeffcott', lang: 'it-IT', dir: 'ltr' },
    ar: { value: 'منشورات Alex Jeffcott', lang: 'ar', dir: 'rtl' },
  });
});

test('a text that is the same in every language is not repeated', () => {
  const manifest = JSON.parse(renderManifest(languages)) as Record<string, unknown>;
  expect(manifest).not.toHaveProperty('name_localized');
});

test('a language shares its key only when no other site language has the same base', () => {
  const [english] = languages;
  if (english === undefined) throw new Error('no language');
  const american: Language = { ...english, locale: 'en-US', prefix: '/en/' };
  expect(manifestKey(english, languages)).toBe('en');
  expect(manifestKey(american, [english, american])).toBe('en-US');
  expect(manifestKey(english, [english, american])).toBe('en-GB');
});

test('the icons include 192 and 512 pixels, and a maskable one', () => {
  expect(ICONS.map((icon) => `${icon.sizes} ${icon.purpose}`)).toEqual([
    '192x192 any',
    '512x512 any',
    '512x512 maskable',
  ]);
  expect(TOUCH_ICON.sizes).toBe('180x180');
});

test('the theme colours are the page background colours in style.css', async () => {
  const css = await Bun.file(new URL('../public/style.css', import.meta.url)).text();
  const backgrounds = [...css.matchAll(/--bg: (#[0-9a-f]{6});/g)].map((match) => match[1]);
  expect(backgrounds).toEqual([THEME_COLOURS.light, THEME_COLOURS.dark]);
});

test('every icon in the manifest is a PNG of its stated size in public/', async () => {
  for (const { src, sizes } of [...ICONS, { src: TOUCH_ICON.href, sizes: TOUCH_ICON.sizes }]) {
    const bytes = new Uint8Array(
      await Bun.file(new URL(`../public${src}`, import.meta.url)).arrayBuffer(),
    );
    const view = new DataView(bytes.buffer);
    expect(`${view.getUint32(16)}x${view.getUint32(20)}`).toBe(sizes);
  }
});
