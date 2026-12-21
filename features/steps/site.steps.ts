import { expect } from '@playwright/test';
import type { DataTable } from 'playwright-bdd';
import { directionOf, Given, type Edge, type Scheme, Then, When } from './fixtures.ts';

const PAGE = '(home page|about page|page-not-found page|post "[^"]+")';

Given('the site is built in {word} direction', ({ visitor }, name: string) => {
  visitor.direction = directionOf(name);
});

Given("the visitor's system prefers the {word} colour scheme", ({ visitor }, scheme: string) => {
  visitor.scheme = scheme as Scheme;
});

Given("the visitor's screen is {int} pixels wide", async ({ visitor }, width: number) => {
  await visitor.page.setViewportSize({ width, height: 640 });
});

Given('the site has these posts:', async ({ visitor }, table: DataTable) => {
  const posts = await visitor.fixturePosts();
  const rows = table.hashes();
  expect(posts.length).toBe(rows.length);
  for (const row of rows) {
    const post = posts.find((candidate) => candidate.address === row.address);
    expect(post, `fixture post ${row.address}`).toBeDefined();
    expect(post?.title).toBe(row.title);
    expect(post?.published).toBe(row.published);
    expect(post?.draft ? 'yes' : 'no').toBe(row.draft);
  }
});

Given(new RegExp(`^a visitor is on the ${PAGE}$`), async ({ visitor }, pageName: string) => {
  await visitor.openPage(pageName);
});

When(new RegExp(`^a visitor opens the ${PAGE}$`), async ({ visitor }, pageName: string) => {
  await visitor.openPage(pageName);
});

When('a visitor opens the address {string}', async ({ visitor }, path: string) => {
  await visitor.open(path);
});

When('they open the post {string}', async ({ visitor }, title: string) => {
  await visitor.page.getByRole('main').getByRole('link', { name: title }).click();
});

When('they open {string} in the site navigation', async ({ visitor }, name: string) => {
  await visitor.page.getByRole('navigation').getByRole('link', { name, exact: true }).click();
});

When('they point at the post {string} and then open it', async ({ visitor }, title: string) => {
  await visitor.pointAtThenOpen(title);
});

Then('the page was loaded before they clicked', async ({ visitor }) => {
  expect(visitor.speculativePurpose).toContain('prerender');
  expect(await visitor.deliveredEarly()).toBe(true);
});

Then('they see the heading {string}', async ({ visitor }, name: string) => {
  await expect(visitor.page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible();
});

Then('they see that it was published on {string}', async ({ visitor }, date: string) => {
  await expect(visitor.page.getByRole('main').locator('time').first()).toHaveText(date);
});

Then('they see these posts in this order:', async ({ visitor }, table: DataTable) => {
  const titles = await visitor.page.locator('main .posts li a').allTextContents();
  expect(titles).toEqual(table.hashes().map((row) => row.title));
});

Then('they do not see the post {string}', async ({ visitor }, title: string) => {
  await expect(visitor.page.getByRole('link', { name: title })).toHaveCount(0);
  await expect(visitor.page.getByRole('main')).not.toContainText(title);
});

Then(
  'the post address {string} shows the page-not-found page',
  async ({ visitor }, address: string) => {
    await visitor.open(`/posts/${address}/`);
    expect(visitor.response?.status()).toBe(404);
    await expect(
      visitor.page.getByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeVisible();
  },
);

Then('the response status is {int}', ({ visitor }, status: number) => {
  expect(visitor.response?.status()).toBe(status);
});

Then('they can follow a link to the home page', async ({ visitor }) => {
  await visitor.page.getByRole('main').getByRole('link').first().click();
  await expect(visitor.page).toHaveURL(`${visitor.baseUrl}/`);
  await expect(
    visitor.page.getByRole('heading', { level: 1, name: 'Alex Jeffcott' }),
  ).toBeVisible();
});

Then('the site navigation has links to the home page and the about page', async ({ visitor }) => {
  const links = visitor.page.getByRole('navigation').getByRole('link');
  await expect(links).toHaveText(['Home', 'About']);
  expect(await links.evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href')))).toEqual([
    '/',
    '/about/',
  ]);
});

Then('the navigation marks {string} as the current page', async ({ visitor }, name: string) => {
  const current = visitor.page.getByRole('navigation').locator('[aria-current="page"]');
  await expect(current).toHaveCount(1);
  await expect(current).toHaveText(name);
});

When('a feed reader fetches the feed', async ({ visitor }) => {
  await visitor.open('/feed.xml');
});

Then('the feed lists these posts in this order:', async ({ visitor }, table: DataTable) => {
  const xml = await visitor.response?.text();
  const entries = await visitor.page.evaluate((source) => {
    const feed = new DOMParser().parseFromString(source, 'application/xml');
    return [...feed.getElementsByTagName('entry')].map((entry) => ({
      title: entry.getElementsByTagName('title')[0]?.textContent,
      address: entry.getElementsByTagName('link')[0]?.getAttribute('href'),
    }));
  }, xml ?? '');
  expect(entries).toEqual(
    table.hashes().map((row) => ({ title: row.title, address: row.address })),
  );
});

Then('the page names the feed for feed readers', async ({ visitor }) => {
  const link = visitor.page.locator('head link[rel="alternate"][type="application/atom+xml"]');
  await expect(link).toHaveCount(1);
  const href = await link.getAttribute('href');
  const response = await visitor.page.request.get(new URL(href ?? '', visitor.page.url()).href);
  expect(response.status()).toBe(200);
});

Then(
  'the page states the language {string} and the direction {string}',
  async ({ visitor }, language: string, direction: string) => {
    const html = visitor.page.locator('html');
    await expect(html).toHaveAttribute('lang', language);
    await expect(html).toHaveAttribute('dir', directionOf(direction));
  },
);

Then(
  'the main heading starts at the {word} edge of the content',
  async ({ visitor }, edge: string) => {
    await visitor.expectHeadingAt(edge as Edge);
  },
);

Then('an automated check finds no WCAG 2.2 AA violations', async ({ visitor }) => {
  expect(await visitor.accessibilityViolations()).toEqual([]);
});

Then('the page does not scroll sideways', async ({ visitor }) => {
  const overflow = await visitor.page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

Then('the code sample and the inline code read left to right', async ({ visitor }) => {
  const main = visitor.page.getByRole('main');
  for (const code of [main.locator('pre').first(), main.locator('p code').first()]) {
    await expect(code).toHaveCSS('direction', 'ltr');
  }
});

When('they press Tab once', async ({ visitor }) => {
  await visitor.pressTab();
});

Then('the focused element is a visible link to the main content', async ({ visitor }) => {
  const focused = visitor.page.locator(':focus');
  await expect(focused).toHaveAttribute('href', '#content');
  await expect(focused).toBeVisible();
  await expect(focused).toBeInViewport({ ratio: 1 });
});

When('they press Enter', async ({ visitor }) => {
  await visitor.page.keyboard.press('Enter');
});

Then('the next Tab moves focus into the main content', async ({ visitor }) => {
  await visitor.pressTab();
  const inside = await visitor.page.evaluate(() => {
    const main = document.querySelector('main');
    const active = document.activeElement;
    return main !== null && active !== null && active !== main && main.contains(active);
  });
  expect(inside).toBe(true);
});

Given("the visitor's browser runs no JavaScript", async ({ visitor }) => {
  await visitor.runWithoutJavaScript();
});

Then('they see the code sample {string}', async ({ visitor }, path: string) => {
  const code = visitor.page.locator('main pre code');
  await expect(code).toBeVisible();
  expect(await code.textContent()).toBe(await visitor.sampleText(path));
});

Then('they see no button to copy code', async ({ visitor }) => {
  await expect(visitor.page.getByRole('button')).toHaveCount(0);
  await expect(visitor.page.locator('copy-code button')).toBeHidden();
});

Given('their browser refuses to write to the clipboard', async ({ visitor }) => {
  await visitor.stubClipboard('refusing');
});

When('they copy the code sample', async ({ visitor }) => {
  if (visitor.clipboard === undefined) await visitor.stubClipboard('accepting');
  await visitor.page.getByRole('button', { name: 'Copy code' }).click();
});

When('they copy the code sample with the keyboard', async ({ visitor }) => {
  if (visitor.clipboard === undefined) await visitor.stubClipboard('accepting');
  await visitor.focusCopyButton();
  await visitor.page.keyboard.press('Enter');
});

Then('the text of {string} goes to the clipboard', async ({ visitor }, path: string) => {
  expect(await visitor.writtenToClipboard()).toEqual([await visitor.sampleText(path)]);
});

Then('they are told {string}', async ({ visitor }, message: string) => {
  await expect(visitor.page.getByRole('status')).toHaveText(message);
});

Then('a screen reader finds this structure:', async ({ visitor }, tree: string) => {
  await expect(visitor.page.locator('body')).toMatchAriaSnapshot(tree);
});
