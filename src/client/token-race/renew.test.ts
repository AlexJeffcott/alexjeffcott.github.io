import { expect, test } from 'bun:test';
import {
  REUSE_INTERVAL_MS,
  renew,
  renewWithLock,
  TokenServer,
  type Step,
  type WithLock,
} from './renew.ts';

function setUp(acceptRepeat = false) {
  let issued = 0;
  const server = new TokenServer(
    () => `token-${(issued += 1)}`,
    () => Bun.sleep(1),
  );
  let stored = { refresh: server.issue(), expired: true };
  const client = () => {
    const steps: Step[] = [];
    return {
      steps,
      renewal: {
        read: () => stored,
        write: (tokens: typeof stored) => {
          stored = tokens;
        },
        send: (token: string) => server.refresh(token, acceptRepeat),
        report: (step: Step) => {
          steps.push(step);
        },
      },
    };
  };
  return { first: client(), second: client(), stored: () => stored };
}

function queue(): WithLock {
  let last: Promise<unknown> = Promise.resolve();
  return (task) => {
    const result = last.then(task);
    last = result;
    return result;
  };
}

test('without a lock, the server refuses the second use of the token', async () => {
  const { first, second } = setUp();
  expect(await Promise.all([renew(first.renewal), renew(second.renewal)])).toEqual([true, false]);
  expect(first.steps).toEqual(['sends', 'granted']);
  expect(second.steps).toEqual(['sends', 'refused']);
});

test('with a lock, the second client finds fresh tokens and sends nothing', async () => {
  const { first, second, stored } = setUp();
  const withLock = queue();
  expect(
    await Promise.all([
      renewWithLock(first.renewal, withLock),
      renewWithLock(second.renewal, withLock),
    ]),
  ).toEqual([true, true]);
  expect(first.steps).toEqual(['asks', 'holds', 'sends', 'granted']);
  expect(second.steps).toEqual(['asks', 'holds', 'fresh']);
  expect(stored()).toEqual({ refresh: 'token-2', expired: false });
});

test('when the server accepts a repeat, both clients get the same new token', async () => {
  const { first, second, stored } = setUp(true);
  expect(await Promise.all([renew(first.renewal), renew(second.renewal)])).toEqual([true, true]);
  expect(first.steps).toEqual(['sends', 'granted']);
  expect(second.steps).toEqual(['sends', 'repeated']);
  expect(stored()).toEqual({ refresh: 'token-2', expired: false });
});

test('the server refuses a repeat after the reuse interval, and an unknown token at any time', async () => {
  let issued = 0;
  let now = 0;
  const server = new TokenServer(
    () => `token-${(issued += 1)}`,
    () => Promise.resolve(),
    () => now,
  );
  const token = server.issue();
  expect(await server.refresh(token, true)).toEqual({ refresh: 'token-2', repeated: false });
  now = REUSE_INTERVAL_MS;
  expect(await server.refresh(token, true)).toEqual({ refresh: 'token-2', repeated: true });
  expect(await server.refresh('stranger', true)).toBeNull();
  now = REUSE_INTERVAL_MS + 1;
  expect(await server.refresh(token, true)).toBeNull();
});
