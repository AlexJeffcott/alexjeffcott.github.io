import { expect } from '@playwright/test';
import { CATALOGUES } from '../../src/strings/index.ts';
import { directionNamed, Then, When } from './fixtures.ts';

const everyCatalogue = Object.values(CATALOGUES);

When(
  /^a visitor opens the (post "[^"]+") in Firefox's reader view$/,
  async ({ visitor }, pageName: string) => {
    await visitor.openInFirefoxReaderView(pageName);
  },
);

Then('the browser offers reader view', async ({ visitor }) => {
  expect((await visitor.readerView()).offered).toBe(true);
});

Then('the browser does not offer reader view', async ({ visitor }) => {
  expect((await visitor.readerView()).offered).toBe(false);
});

Then('reader view shows the title {string}', async ({ visitor }, title: string) => {
  expect((await visitor.readerView()).title).toBe(title);
});

Then(
  'reader view names the author {string} and the site {string}',
  async ({ visitor }, author: string, site: string) => {
    const view = await visitor.readerView();
    expect(view.byline).toBe(author);
    expect(view.siteName).toBe(site);
  },
);

Then('reader view names the author {string}', async ({ visitor }, author: string) => {
  expect((await visitor.readerView()).byline).toBe(author);
});

Then('reader view gives the summary {string}', async ({ visitor }, summary: string) => {
  expect((await visitor.readerView()).excerpt).toBe(summary);
});

Then('reader view gives the publication date {string}', async ({ visitor }, day: string) => {
  expect((await visitor.readerView()).publishedTime).toBe(day);
});

Then('reader view shows the text {string}', async ({ visitor }, text: string) => {
  expect((await visitor.readerView()).text).toContain(text);
});

Then(/^reader view shows all of the (?:post|page) below its title$/, async ({ visitor }) => {
  expect((await visitor.readerView()).text).toBe(await visitor.textBelowTitle());
});

Then('reader view shows all of the post with its title again', async ({ visitor }) => {
  const heading = await visitor.page.getByRole('heading', { level: 1 }).textContent();
  expect((await visitor.readerView()).text).toBe(
    `${heading ?? ''}${await visitor.textBelowTitle()}`,
  );
});

Then('reader view leaves out the navigation', async ({ visitor }) => {
  const view = await visitor.readerView();
  expect(view.navigations).toBe(0);
  for (const strings of everyCatalogue) expect(view.text).not.toContain(strings.skipToContent);
});

Then('reader view leaves out the navigation and the copy button', async ({ visitor }) => {
  const view = await visitor.readerView();
  expect(view.navigations).toBe(0);
  expect(view.buttons).toBe(0);
  for (const strings of everyCatalogue) {
    expect(view.text).not.toContain(strings.skipToContent);
    expect(view.text).not.toContain(strings.copyCode);
  }
});

Then(
  'reader view reads {word}, with the code left to right',
  async ({ visitor }, direction: string) => {
    const view = await visitor.readerView();
    expect(view.dir).toBe(directionNamed(direction));
    expect(view.codeDirections.length).toBeGreaterThan(0);
    expect(view.codeDirections.every((dir) => dir === 'ltr')).toBe(true);
  },
);
