import AxeBuilder from '@axe-core/playwright';
import { chromium, firefox, webkit } from '@playwright/test';
import { parseArgs } from 'node:util';
import {
  BROWSERS,
  describeViolation,
  pagePaths,
  report,
  SCHEMES,
  WCAG_22_AA,
  type Run,
} from '../src/accessibility.ts';
import { loadContent } from '../src/content.ts';
import { planSite } from '../src/plan.ts';

const { values, positionals } = parseArgs({
  options: { content: { type: 'string', default: 'content' } },
  allowPositionals: true,
});
const baseUrl = positionals[0];
if (baseUrl === undefined) {
  console.error('usage: bun scripts/accessibility.ts <baseUrl> [--content <dir>]');
  process.exit(2);
}

const plan = planSite(await loadContent(values.content));
const paths = pagePaths(plan, `/no-such-page-${crypto.randomUUID().slice(0, 8)}/`);
const engines = { chromium, firefox, webkit };

async function check(name: (typeof BROWSERS)[number]): Promise<Run[]> {
  const browser = await engines[name].launch();
  const runs: Run[] = [];
  try {
    for (const scheme of SCHEMES) {
      const context = await browser.newContext({ colorScheme: scheme });
      const page = await context.newPage();
      for (const path of paths) {
        try {
          await page.goto(new URL(path.slice(1), baseUrl).href);
          const result = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
          runs.push({
            path,
            browser: name,
            scheme,
            problems: result.violations.map(describeViolation),
          });
        } catch (error) {
          runs.push({ path, browser: name, scheme, problems: [String(error)] });
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
  return runs;
}

const { ok, lines } = report((await Promise.all(BROWSERS.map(check))).flat());
for (const line of lines) console.log(line);
process.exit(ok ? 0 : 1);
