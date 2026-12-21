import { parseArgs } from 'node:util';
import { loadContent } from '../src/content.ts';
import { absolute } from '../src/feed.ts';
import { planSite } from '../src/plan.ts';
import { BASE_URL } from '../src/site.tsx';
import {
  checkFeed,
  checkHeading,
  checkHome,
  checkNotFound,
  checkScript,
  checkStylesheet,
  formatCheck,
  type Check,
  type Fetched,
} from '../src/smoke.ts';

const { values, positionals } = parseArgs({
  options: { bust: { type: 'string' } },
  allowPositionals: true,
});
const baseUrl = positionals[0];
if (baseUrl === undefined) {
  console.error('usage: bun scripts/smoke.ts <baseUrl> [--bust <token>]');
  process.exit(2);
}

async function get(path: string): Promise<Fetched> {
  const url = new URL(path.slice(1), baseUrl);
  if (values.bust !== undefined) url.searchParams.set('v', values.bust);
  const res = await fetch(url, { headers: { 'cache-control': 'no-cache' } });
  return {
    status: res.status,
    contentType: res.headers.get('content-type') ?? '',
    body: await res.text(),
  };
}

async function guarded(name: string, run: () => Promise<Check>): Promise<Check> {
  try {
    return await run();
  } catch (error) {
    return { name, ok: false, detail: String(error) };
  }
}

const plan = planSite(await loadContent('content'));
const missing = `/no-such-page-${crypto.randomUUID().slice(0, 8)}/`;

const perLanguage = plan.languages.flatMap((page) => [
  guarded(page.home, async () =>
    checkHome(await get(page.home), {
      path: page.home,
      lang: page.language.locale,
      dir: page.language.dir,
      links: page.list.map((listed) => ({ href: listed.path, title: listed.version.title })),
    }),
  ),
  ...page.posts.map((listed) =>
    guarded(listed.path, async () =>
      checkHeading(listed.path, await get(listed.path), listed.version.title),
    ),
  ),
  guarded(page.about.path, async () =>
    checkHeading(page.about.path, await get(page.about.path), page.about.page.title),
  ),
  guarded(page.feed, async () =>
    checkFeed(
      page.feed,
      await get(page.feed),
      page.list.map((listed) => absolute(BASE_URL, listed.path)),
    ),
  ),
]);

const checks: Check[] = [
  ...(await Promise.all(perLanguage)),
  await guarded('/style.css', async () => checkStylesheet(await get('/style.css'))),
  await guarded('/elements.js', async () => checkScript(await get('/elements.js'))),
  await guarded(missing, async () =>
    checkNotFound(
      missing,
      await get(missing),
      plan.languages.map((page) => page.language.strings.pageNotFound),
    ),
  ),
];

for (const check of checks) console.log(formatCheck(check));
process.exit(checks.every((check) => check.ok) ? 0 : 1);
