import { expect } from '@playwright/test';
import type { DataTable } from 'playwright-bdd';
import { MANIFEST_PATH } from '../../src/manifest.ts';
import { Given, localeNamed, Then, When } from './fixtures.ts';

const PAGE = '(home page|about page|page-not-found page|post "[^"]+")';

const MANIFEST_FIELDS: Record<string, string> = {
  name: 'name',
  description: 'description',
  language: 'lang',
  direction: 'dir',
  id: 'id',
  start: 'start_url',
  scope: 'scope',
  display: 'display',
};

Given('the visitor is online', ({ visitor }) => {
  visitor.goOnline();
});

Given(new RegExp(`^a visitor opened the ${PAGE}$`), async ({ visitor }, pageName: string) => {
  await visitor.openPage(pageName);
  await visitor.waitUntilKept();
});

Given('they opened the post {string} from it', async ({ visitor }, title: string) => {
  await visitor.page.getByRole('main').getByRole('link', { name: title }).click();
  await expect(visitor.page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await visitor.waitUntilKept();
});

Given(
  'the heading of the post {string} has since changed to {string}',
  async ({ visitor }, title: string, heading: string) => {
    visitor.changeHeading(await visitor.pathOfPost(title), title, heading);
  },
);

When('they lose their connection', async ({ visitor }) => {
  await visitor.loseConnection();
});

When(new RegExp(`^they open the ${PAGE} again$`), async ({ visitor }, pageName: string) => {
  await visitor.tryOpen(await visitor.pathOf(pageName));
});

When(
  /^they open the (home page|about page|page-not-found page)$/,
  async ({ visitor }, pageName: string) => {
    await visitor.tryOpen(await visitor.pathOf(pageName));
  },
);

Then('the page has its styles', async ({ visitor }) => {
  expect(await visitor.hasStyles()).toBe(true);
});

Then('the page does not open', async ({ visitor }) => {
  expect(await visitor.showsSitePage()).toBe(false);
});

Then('the page names the app manifest', async ({ visitor }) => {
  const href = await visitor.page.locator('head link[rel="manifest"]').getAttribute('href');
  expect(href).toBe(MANIFEST_PATH);
  await visitor.appManifest();
});

Then('the app manifest says:', async ({ visitor }, table: DataTable) => {
  const manifest = await visitor.appManifest();
  const expected = table.rowsHash();
  const actual = Object.fromEntries(
    Object.keys(expected).map((label) => [label, manifest[MANIFEST_FIELDS[label] ?? label]]),
  );
  expect(actual).toEqual(expected);
});

Then(
  'the app manifest describes the app in these languages:',
  async ({ visitor }, table: DataTable) => {
    const manifest = await visitor.appManifest();
    const rows: Record<string, string>[] = table.hashes();
    const expected = Object.fromEntries(
      rows.map((row): [string, Record<string, string | undefined>] => [
        row.key ?? '',
        { value: row.description, lang: localeNamed(row.language ?? ''), dir: row.direction },
      ]),
    );
    expect(manifest.description_localized).toEqual(expected);
  },
);

Then('the app manifest has these icons:', async ({ visitor }, table: DataTable) => {
  const { icons } = await visitor.appManifest();
  expect(icons.map((icon) => ({ size: icon.sizes, purpose: icon.purpose }))).toEqual(
    table.hashes(),
  );
});

Then('every icon in the app manifest loads at its stated size', async ({ visitor }) => {
  const { icons } = await visitor.appManifest();
  expect(await visitor.iconSizes(icons.map((icon) => icon.src))).toEqual(
    icons.map((icon) => icon.sizes),
  );
});

Then('the browser finds no reason the site cannot be installed', async ({ visitor }) => {
  const session = await visitor.page.context().newCDPSession(visitor.page);
  const { installabilityErrors } = await session.send('Page.getInstallabilityErrors');
  expect(installabilityErrors.map((error) => error.errorId)).toEqual([]);
});
