import type { SitePlan } from './types.ts';

export const WCAG_22_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
export const BROWSERS = ['chromium', 'firefox', 'webkit'] as const;
export const SCHEMES = ['light', 'dark'] as const;

export type Violation = {
  id: string;
  impact?: string | null;
  help: string;
  nodes: { target: unknown[] }[];
};

export type Run = { path: string; browser: string; scheme: string; problems: string[] };

export function pagePaths(plan: SitePlan, missing: string): string[] {
  return [
    ...plan.languages.flatMap((page) => [
      page.home,
      ...page.posts.map((listed) => listed.path),
      page.about.path,
    ]),
    missing,
  ];
}

export function describeViolation(violation: Violation): string {
  const targets = violation.nodes.map((node) => node.target.join(' ')).join(', ');
  return `${violation.id} (${violation.impact ?? 'no impact given'}): ${violation.help}: ${targets}`;
}

export function report(runs: Run[]): { ok: boolean; lines: string[] } {
  const paths = [...new Set(runs.map((run) => run.path))];
  const lines = paths.flatMap((path) => {
    const all = runs.filter((run) => run.path === path);
    const failed = all.filter((run) => run.problems.length > 0);
    if (failed.length === 0) return [`PASS  ${path}  ${all.length} runs, no violations`];
    return [
      `FAIL  ${path}  ${failed.length} of ${all.length} runs`,
      ...failed.flatMap((run) =>
        run.problems.map((problem) => `        ${run.browser} ${run.scheme}  ${problem}`),
      ),
    ];
  });
  return { ok: runs.length > 0 && runs.every((run) => run.problems.length === 0), lines };
}
