import { parseArgs } from 'node:util';
import { loadAbout, loadPosts, publishedPosts } from '../src/content.ts';
import {
  checkAbout,
  checkFeed,
  checkHome,
  checkNotFound,
  checkPost,
  checkScript,
  checkStylesheet,
  formatCheck,
  type Check,
  type Fetched,
} from '../src/smoke.ts';
import { BASE_URL } from '../src/site.tsx';
import { strings } from '../src/strings/en-GB.ts';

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

const published = publishedPosts(await loadPosts('content'));
const about = await loadAbout('content');
const missing = `/no-such-page-${crypto.randomUUID().slice(0, 8)}/`;

const checks: Check[] = [
  await guarded('/', async () => checkHome(await get('/'), published)),
  ...(await Promise.all(
    published.map((post) =>
      guarded(`/posts/${post.address}/`, async () =>
        checkPost(post, await get(`/posts/${post.address}/`)),
      ),
    ),
  )),
  await guarded('/about/', async () => checkAbout(await get('/about/'), about)),
  await guarded('/feed.xml', async () => checkFeed(await get('/feed.xml'), published, BASE_URL)),
  await guarded('/style.css', async () => checkStylesheet(await get('/style.css'))),
  await guarded('/elements.js', async () => checkScript(await get('/elements.js'))),
  await guarded(missing, async () =>
    checkNotFound(missing, await get(missing), strings.pageNotFound),
  ),
];

for (const check of checks) console.log(formatCheck(check));
process.exit(checks.every((check) => check.ok) ? 0 : 1);
