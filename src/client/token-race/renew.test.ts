import { expect, test } from 'bun:test';
import { renew, renewWithLock, TokenServer, type Step, type WithLock } from './renew.ts';

function setUp() {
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
        send: (token: string) => server.refresh(token),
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
