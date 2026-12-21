export type PagesBuild = { commit?: string; status?: string };

export type BuildWatch = {
  commit: string;
  pushed: boolean;
  requested: boolean;
  waitedMs: number;
};

export type BuildStep = 'done' | 'errored' | 'request' | 'wait';

export const REQUEST_AFTER_MS = 60_000;

export function nextBuildStep(latest: PagesBuild | null, watch: BuildWatch): BuildStep {
  if (latest?.commit === watch.commit) {
    if (latest.status === 'built') return 'done';
    if (latest.status === 'errored') return 'errored';
    return 'wait';
  }
  if (watch.requested) return 'wait';
  return !watch.pushed || watch.waitedMs >= REQUEST_AFTER_MS ? 'request' : 'wait';
}
