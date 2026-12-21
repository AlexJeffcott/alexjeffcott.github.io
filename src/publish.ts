import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

export type Built = { commit: string; tree: string; remoteCommit: string | null; changed: boolean };
export type Published = Built & { pushed: boolean };

export async function git(
  cwd: string,
  args: string[],
  env: Record<string, string> = {},
): Promise<string> {
  const proc = Bun.spawn(['git', ...args], {
    cwd,
    env: { ...process.env, ...env },
    stdout: 'pipe',
    stderr: 'pipe',
  });
  const [out, err, code] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  if (code !== 0) throw new Error(`git ${args.join(' ')} failed (${code})\n${out}${err}`);
  return out.trim();
}

export async function buildDeployCommit(
  repoDir: string,
  remote: string,
  distDir: string,
): Promise<Built> {
  const repo = resolve(repoDir);
  const dist = resolve(distDir);
  const remoteRef = `refs/remotes/${remote}/gh-pages`;
  const listing = await git(repo, ['ls-remote', '--heads', remote, 'gh-pages']);
  let remoteCommit: string | null = null;
  let remoteTree: string | null = null;
  if (listing !== '') {
    await git(repo, ['fetch', remote, `+refs/heads/gh-pages:${remoteRef}`]);
    remoteCommit = await git(repo, ['rev-parse', remoteRef]);
    remoteTree = await git(repo, ['rev-parse', `${remoteRef}^{tree}`]);
  }
  const gitDir = resolve(repo, await git(repo, ['rev-parse', '--git-dir']));
  const scratch = await mkdtemp(join(tmpdir(), 'deploy-index-'));
  try {
    const env = { GIT_INDEX_FILE: join(scratch, 'index') };
    await git(dist, [`--git-dir=${gitDir}`, `--work-tree=${dist}`, 'add', '-A', '-f', '.'], env);
    const tree = await git(dist, [`--git-dir=${gitDir}`, 'write-tree'], env);
    if (tree === remoteTree) {
      return { commit: remoteCommit ?? '', tree, remoteCommit, changed: false };
    }
    const source = await git(repo, ['rev-parse', '--short', 'HEAD']);
    const parents = remoteCommit === null ? [] : ['-p', remoteCommit];
    const commit = await git(repo, ['commit-tree', tree, ...parents, '-m', `Deploy ${source}`]);
    return { commit, tree, remoteCommit, changed: true };
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

export async function publish(
  repoDir: string,
  remote: string,
  distDir: string,
): Promise<Published> {
  const built = await buildDeployCommit(repoDir, remote, distDir);
  if (!built.changed) {
    console.log('nothing to deploy');
    return { ...built, pushed: false };
  }
  await git(resolve(repoDir), ['push', remote, `${built.commit}:refs/heads/gh-pages`]);
  return { ...built, pushed: true };
}
