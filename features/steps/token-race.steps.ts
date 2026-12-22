import { expect } from '@playwright/test';
import { Given, Then, When, type Visitor } from './fixtures.ts';

const race = (visitor: Visitor) => visitor.page.locator('token-race');

const states = (visitor: Visitor) => [
  race(visitor).locator('[data-client="page"] [data-state]:visible'),
  race(visitor).frameLocator('iframe').locator('[data-state]:visible'),
];

const shownStates = (visitor: Visitor) =>
  Promise.all(states(visitor).map((state) => state.textContent()));

const outcome = (visitor: Visitor) => race(visitor).getByRole('status');

async function turnLockOn(visitor: Visitor): Promise<void> {
  await race(visitor).getByRole('radio', { name: 'A lock in the browser' }).check();
}

async function letServerAcceptRepeat(visitor: Visitor): Promise<void> {
  await race(visitor).getByRole('radio', { name: 'The server accepts a repeat' }).check();
}

Given('they turn the lock on', async ({ visitor }) => {
  await turnLockOn(visitor);
});

When('they turn the lock on', async ({ visitor }) => {
  await turnLockOn(visitor);
});

Given('they let the server accept a repeat', async ({ visitor }) => {
  await letServerAcceptRepeat(visitor);
});

When('they let the server accept a repeat', async ({ visitor }) => {
  await letServerAcceptRepeat(visitor);
});

Then('the lock is off', async ({ visitor }) => {
  await expect(
    race(visitor).getByRole('radio', { name: 'A lock in the browser' }),
  ).not.toBeChecked();
});

Then('one of them got the same new tokens as the other', async ({ visitor }) => {
  const repeats = [
    race(visitor).locator('[data-client="page"] [data-step="repeated"]:visible'),
    race(visitor).frameLocator('iframe').locator('[data-step="repeated"]:visible'),
  ];
  const counts = await Promise.all(repeats.map((repeat) => repeat.count()));
  expect(counts.toSorted()).toEqual([0, 1]);
});

When('they expire the access token', async ({ visitor }) => {
  await race(visitor).getByRole('button', { name: 'Expire the access token' }).click();
  await expect(outcome(visitor)).toBeEmpty();
  await expect(outcome(visitor)).not.toBeEmpty();
});

Then('one of the page and the iframe is signed out', async ({ visitor }) => {
  expect((await shownStates(visitor)).toSorted()).toEqual(['Signed in', 'Signed out']);
});

Then('the page and the iframe are both signed in', async ({ visitor }) => {
  expect(await shownStates(visitor)).toEqual(['Signed in', 'Signed in']);
});

Then('they are told which one was signed out', async ({ visitor }) => {
  const [page] = await shownStates(visitor);
  await expect(outcome(visitor)).toContainText(
    page === 'Signed out' ? 'The page was signed out.' : 'The iframe was signed out.',
  );
});

Then('they see no token race', async ({ visitor }) => {
  await expect(race(visitor)).toHaveCount(1);
  await expect(race(visitor)).toBeHidden();
});
