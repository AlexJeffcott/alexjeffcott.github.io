import { rm } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { nextBuildStep, type PagesBuild } from '../src/pages.ts';
import { buildDeployCommit, git, publish } from '../src/publish.ts';

const { values } = parseArgs({ options: { 'dry-run': { type: 'boolean', default: false } } });
const dryRun = values['dry-run'];
const root = new URL('..', import.meta.url).pathname;

type Outcome = { code: number; output: string };

async function exec(cmd: string[], cwd = root): Promise<Outcome> {
  try {
    const proc = Bun.spawn(cmd, { cwd, stdout: 'pipe', stderr: 'pipe' });
    const [out, err, code] = await Promise.all([
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
      proc.exited,
    ]);
    return { code, output: out + err };
  } catch (error) {
    return { code: 127, output: `could not run ${cmd[0]}: ${String(error)}\n` };
  }
}

function fail(step: string, output: string): never {
  console.log(`FAIL  ${step}`);
  console.log(output);
  process.exit(1);
}

async function step(name: string, cmd: string[]): Promise<string> {
  const { code, output } = await exec(cmd);
  if (code !== 0) fail(name, `$ ${cmd.join(' ')}\n${output}`);
  console.log(`ok    ${name}`);
  return output;
}

async function attempt<T>(name: string, run: () => Promise<T>): Promise<T> {
  try {
    const result = await run();
    console.log(`ok    ${name}`);
    return result;
  } catch (error) {
    return fail(name, error instanceof Error ? error.message : String(error));
  }
}

const branch = await git(root, ['rev-parse', '--abbrev-ref', 'HEAD']);
const dirty = await git(root, ['status', '--porcelain']);
if (branch !== 'main' || dirty !== '') {
  fail('on main with a clean tree', `branch "${branch}"\n${dirty === '' ? 'clean' : dirty}`);
}
console.log('ok    on main with a clean tree');

const originUrl = await git(root, ['remote', 'get-url', 'origin']);
const parsed = /github\.com[:/]([^/]+)\/([^/]+?)(?:\.git)?\/?$/.exec(originUrl);
if (parsed === null) fail('read owner and repo', `cannot parse origin url ${originUrl}`);
const owner = parsed[1] ?? '';
const repo = parsed[2] ?? '';
const api = `repos/${owner}/${repo}`;
const liveUrl = `https://${owner.toLowerCase()}.github.io/`;

const checks: [string, string[]][] = [
  ['bun run check', ['bun', 'run', 'check']],
  ['bun run lint', ['bun', 'run', 'lint']],
  ['bun fmt --check', ['bun', 'fmt', '--no-script', '--check']],
  ['bun run test', ['bun', 'run', 'test']],
  ['bun run e2e', ['bun', 'run', 'e2e']],
  ['gitleaks git', ['gitleaks', 'git', '--no-banner']],
  ['bun audit', ['bun', 'audit']],
  ['osv-scanner bun.lock', ['osv-scanner', 'scan', 'source', '-L', 'bun.lock']],
  [
    'semgrep',
    [
      'semgrep',
      'scan',
      '--config',
      'p/typescript',
      '--metrics=off',
      '--error',
      'src',
      'scripts',
      'features/steps',
    ],
  ],
];
for (const [name, cmd] of checks) await step(name, cmd);

await rm(`${root}dist`, { recursive: true, force: true });
await step('build', ['bun', 'run', 'build']);
await step('gitleaks dir dist', ['gitleaks', 'dir', 'dist', '--no-banner']);

async function reported(name: string, cmd: string[]): Promise<void> {
  const { code, output } = await exec(cmd);
  if (code !== 0) fail(name, output);
  console.log(`ok    ${name}`);
  console.log(output.trimEnd().replace(/^/gm, '        '));
}

async function smoke(baseUrl: string, name: string, bust?: string): Promise<void> {
  const cmd = ['bun', 'scripts/smoke.ts', baseUrl, ...(bust === undefined ? [] : ['--bust', bust])];
  await reported(name, cmd);
}

const probe = Bun.serve({ port: 0, fetch: () => new Response('') });
const port = probe.port;
await probe.stop(true);
const server = Bun.spawn(['bun', 'scripts/serve.ts', '--root', 'dist', '--port', String(port)], {
  cwd: root,
  stdout: 'ignore',
  stderr: 'ignore',
});
try {
  let up = false;
  for (let attempts = 0; attempts < 50 && !up; attempts += 1) {
    up = await fetch(`http://127.0.0.1:${port}/`).then(
      (res) => res.ok,
      () => false,
    );
    if (!up) await Bun.sleep(100);
  }
  if (!up) fail('local server', `no answer on port ${port}`);
  await smoke(`http://127.0.0.1:${port}/`, 'local smoke');
  await reported('local accessibility', [
    'bun',
    'scripts/accessibility.ts',
    `http://127.0.0.1:${port}/`,
  ]);
} finally {
  server.kill();
}

type PagesSource = { branch: string; path: string };

async function pagesSource(): Promise<PagesSource> {
  const { code, output } = await exec(['gh', 'api', `${api}/pages`]);
  if (code !== 0) throw new Error(`gh api ${api}/pages failed\n${output}`);
  const source = (JSON.parse(output) as { source?: PagesSource }).source;
  if (source === undefined) throw new Error(`no source in pages response\n${output}`);
  return source;
}

if (dryRun) {
  const built = await attempt('build gh-pages commit', () =>
    buildDeployCommit(root, 'origin', `${root}dist`),
  );
  console.log(`      gh-pages commit  ${built.changed ? built.commit : '(unchanged)'}`);
  console.log(`      tree             ${built.tree}`);
  console.log(`      remote gh-pages  ${built.remoteCommit ?? 'none'}`);
  const source = await attempt('read pages source', pagesSource);
  console.log(`      pages source     branch ${source.branch}, path ${source.path}`);
  console.log('dry run: nothing pushed');
  process.exit(0);
}

const published = await attempt('publish gh-pages', () => publish(root, 'origin', `${root}dist`));
const source = await attempt('read pages source', pagesSource);
if (source.branch !== 'gh-pages' || source.path !== '/') {
  console.log(`Pages source is branch ${source.branch}, path ${source.path}.`);
  console.log('Run this once, by hand:');
  console.log(`  gh api -X PUT ${api}/pages -f "source[branch]=gh-pages" -f "source[path]=/"`);
  console.log('main is not pushed. Run the deploy again afterwards.');
  process.exit(1);
}
await step('push main', ['git', 'push', 'origin', 'main']);

async function latestBuild(): Promise<{ build: PagesBuild | null; seen: string }> {
  const { code, output } = await exec(['gh', 'api', `${api}/pages/builds/latest`]);
  if (code !== 0) return { build: null, seen: output.trim() };
  const build = JSON.parse(output) as PagesBuild;
  return { build, seen: `commit ${build.commit}, status ${build.status}` };
}

async function requestBuild(): Promise<void> {
  const { code, output } = await exec(['gh', 'api', '-X', 'POST', `${api}/pages/builds`]);
  if (code !== 0) throw new Error(`gh api -X POST ${api}/pages/builds failed\n${output}`);
  console.log('      requested a pages build');
}

async function waitForBuild(commit: string, pushed: boolean): Promise<void> {
  const start = Date.now();
  const deadline = start + 10 * 60 * 1000;
  let requested = false;
  let last = 'no build seen';
  while (Date.now() < deadline) {
    const { build, seen } = await latestBuild();
    last = seen;
    const next = nextBuildStep(build, { commit, pushed, requested, waitedMs: Date.now() - start });
    if (next === 'done') return;
    if (next === 'errored') throw new Error(`pages build errored: ${last}`);
    if (next === 'request') {
      await requestBuild();
      requested = true;
    }
    await Bun.sleep(10_000);
  }
  throw new Error(`timed out after 10 minutes waiting for ${commit}; last: ${last}`);
}
await attempt('wait for pages build', () => waitForBuild(published.commit, published.pushed));
await smoke(liveUrl, 'live smoke', published.commit);
