export type Tokens = { refresh: string; expired: boolean };

export type Step = 'asks' | 'holds' | 'sends' | 'granted' | 'refused' | 'fresh';

export type Renewal = {
  read: () => Tokens;
  write: (tokens: Tokens) => void;
  send: (refreshToken: string) => Promise<string | null>;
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
  const next = await send(tokens.refresh);
  if (next === null) {
    report('refused');
    return false;
  }
  write({ refresh: next, expired: false });
  report('granted');
  return true;
}

export function renewWithLock(renewal: Renewal, withLock: WithLock): Promise<boolean> {
  renewal.report('asks');
  return withLock(() => {
    renewal.report('holds');
    return renew(renewal);
  });
}

export class TokenServer {
  #valid = '';

  constructor(
    private readonly newToken: () => string,
    private readonly travel: () => Promise<void>,
  ) {}

  issue(): string {
    this.#valid = this.newToken();
    return this.#valid;
  }

  async refresh(token: string): Promise<string | null> {
    await this.travel();
    return token === this.#valid ? this.issue() : null;
  }
}
