import { expect, type Page } from '@playwright/test';
import { Given, Then, When } from './fixtures.ts';

When('they reveal diagram {int} with the keyboard', async ({ visitor }, number: number) => {
  const summary = visitor.page.locator('.slides summary').nth(number - 1);
  await summary.focus();
  await summary.press('Enter');
});

Then('they see {int} diagrams', async ({ visitor }, count: number) => {
  await expect(visitor.page.locator('.slides').getByRole('img')).toHaveCount(count);
});

Then('they see the answer {string}', async ({ visitor }, answer: string) => {
  await expect(visitor.page.getByText(answer, { exact: true })).toBeInViewport();
});

Then('the answer {string} is hidden', async ({ visitor }, answer: string) => {
  await expect(visitor.page.getByText(answer, { exact: true })).toBeHidden();
});

const slide = (page: Page, name: string) => page.locator('.slides > figure', { hasText: name });

Given('the page is laid out right to left', async ({ visitor }) => {
  await visitor.page.evaluate(() => {
    document.documentElement.dir = 'rtl';
  });
});

When('they press the {string} arrow', async ({ visitor }, name: string) => {
  await visitor.page.getByRole('button', { name, exact: true }).click();
});

When('they scroll to {string}', async ({ visitor }, name: string) => {
  await slide(visitor.page, name).evaluate((figure) => {
    const track = figure.parentElement;
    if (track === null) throw new Error('The slide has no track');
    track.scrollBy({
      left: figure.getBoundingClientRect().left - track.getBoundingClientRect().left,
    });
  });
});

Then('{string} fills the width of the article', async ({ visitor }, name: string) => {
  const article = visitor.page.locator('article.body');
  await expect
    .poll(async () => {
      const outer = await article.boundingBox();
      const inner = await slide(visitor.page, name).boundingBox();
      if (outer === null || inner === null) return Infinity;
      return Math.max(Math.abs(inner.x - outer.x), Math.abs(inner.width - outer.width));
    })
    .toBeLessThan(1);
});

Then('the arrows name {string}', async ({ visitor }, name: string) => {
  await expect(visitor.page.locator('.slide-controls [role="status"]')).toHaveText(name);
});

Then('the {string} arrow is off', async ({ visitor }, name: string) => {
  await expect(visitor.page.getByRole('button', { name, exact: true })).toHaveAttribute(
    'aria-disabled',
    'true',
  );
});

Then('they see no arrows', async ({ visitor }) => {
  await expect(visitor.page.locator('.slide-controls')).toBeHidden();
});
