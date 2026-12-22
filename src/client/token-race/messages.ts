import type { Answer, Tokens } from './renew.ts';

export type ClientName = 'page' | 'frame';

export type Message =
  | { type: 'ready'; client: ClientName }
  | { type: 'expired'; lock: boolean }
  | { type: 'refresh'; client: ClientName; token: string }
  | { type: 'answer'; client: ClientName; answer: Answer }
  | { type: 'done'; client: ClientName; signedIn: boolean };

const STORAGE_KEY = 'token-race';

export const channelName = (id: string): string => `token-race:${id}`;

export function readTokens(): Tokens {
  return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '') as Tokens;
}

export function writeTokens(tokens: Tokens): void {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
}
