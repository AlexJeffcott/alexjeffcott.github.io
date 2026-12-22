export type Tokens = { refresh: string; expired: boolean };

export type Step = 'asks' | 'holds' | 'sends' | 'granted' | 'repeated' | 'refused' | 'fresh';

export type Protection = 'none' | 'lock' | 'server';

export type Answer = { refresh: string; repeated: boolean } | null;

export type Renewal = {
  read: () => Tokens;
  write: (tokens: Tokens) => void;
  send: (refreshToken: string) => Promise<Answer>;
  report: (step: Step) => void;
};

export type WithLock = <T>(task: () => Promise<T>) => Promise<T>;

export async function renew({ read, write, send, report }: Renewal): Promise<boolean> {
  const tokens = read();
  if (!tokens.expired) {
    report('fresh');
    return true;
  }
  report('sends');
  const answer = await send(tokens.refresh);
  if (answer === null) {
    report('refused');
    return false;
  }
  write({ refresh: answer.refresh, expired: false });
  report(answer.repeated ? 'repeated' : 'granted');
  return true;
}

export function renewWithLock(renewal: Renewal, withLock: WithLock): Promise<boolean> {
  renewal.report('asks');
  return withLock(() => {
    renewal.report('holds');
    return renew(renewal);
  });
}

export const REUSE_INTERVAL_MS = 10_000;

export class TokenServer {
  #valid = '';
  #used = { token: '', at: 0 };

  constructor(
    private readonly newToken: () => string,
    private readonly travel: () => Promise<void>,
    private readonly now: () => number = Date.now,
  ) {}

  issue(): string {
    this.#valid = this.newToken();
    return this.#valid;
  }

  async refresh(token: string, acceptRepeat: boolean): Promise<Answer> {
    await this.travel();
    if (token === this.#valid) {
      this.#used = { token, at: this.now() };
      return { refresh: this.issue(), repeated: false };
    }
    const repeated = token === this.#used.token && this.now() - this.#used.at <= REUSE_INTERVAL_MS;
    return acceptRepeat && repeated ? { refresh: this.#valid, repeated } : null;
  }
}
