import { expect } from '@playwright/test';
import { Then, When } from './fixtures.ts';

When('they reveal diagram {int} with the keyboard', async ({ visitor }, number: number) => {
  const summary = visitor.page.locator('.diagrams summary').nth(number - 1);
  await summary.focus();
  await summary.press('Enter');
});

Then('they see {int} diagrams', async ({ visitor }, count: number) => {
  await expect(visitor.page.locator('.diagrams').getByRole('img')).toHaveCount(count);
});

Then('they see the answer {string}', async ({ visitor }, answer: string) => {
  await expect(visitor.page.getByText(answer, { exact: true })).toBeInViewport();
});

Then('the answer {string} is hidden', async ({ visitor }, answer: string) => {
  await expect(visitor.page.getByText(answer, { exact: true })).toBeHidden();
});
