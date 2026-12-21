import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { ICONS, TOUCH_ICON } from '../src/manifest.ts';
import { THEME_COLOURS } from '../src/theme.ts';

const ACCENT = '#a3401c';
const publicDir = join(import.meta.dir, '../public');
const icons = new Map<string, string>([
  ...ICONS.map((icon): [string, string] => [icon.src, icon.sizes]),
  [TOUCH_ICON.href, TOUCH_ICON.sizes],
]);

const markup = (size: number) => `<!DOCTYPE html>
<html><body style="margin:0">
<div style="inline-size:${size}px;block-size:${size}px;display:grid;place-items:center;
background:${ACCENT};color:${THEME_COLOURS.light};
font:700 ${Math.round(size * 0.4)}px/1 Charter;letter-spacing:0.06em;text-indent:0.06em">AJ</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [href, sizes] of icons) {
  const size = Number(sizes.split('x')[0]);
  const target = join(publicDir, href);
  await mkdir(dirname(target), { recursive: true });
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(markup(size));
  await page.evaluate(() => document.fonts.ready);
  const family = await page.evaluate(() => {
    const probe = (font: string) => {
      const context = document.createElement('canvas').getContext('2d');
      if (context === null) return 0;
      context.font = font;
      return context.measureText('AJ').width;
    };
    return probe('700 100px Charter') !== probe('700 100px serif');
  });
  if (!family) throw new Error('Charter is not installed; the icons need it');
  await page.screenshot({ path: target });
  console.log(`wrote public${href} (${sizes})`);
}
await browser.close();
