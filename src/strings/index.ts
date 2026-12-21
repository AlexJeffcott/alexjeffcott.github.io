import { strings as ar } from './ar.ts';
import { strings as enGB } from './en-GB.ts';
import { strings as itIT } from './it-IT.ts';
import type { Strings } from './types.ts';

export type { Strings } from './types.ts';

export const CATALOGUES: Readonly<Record<string, Strings>> = {
  'en-GB': enGB,
  'it-IT': itIT,
  ar,
};
