import { mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { bundleElements, bundleWorker } from '../src/bundle.ts';
import { loadContent } from '../src/content.ts';
import { buildSite } from '../src/site.tsx';

const { values } = parseArgs({
  options: {
    content: { type: 'string', default: 'content' },
    out: { type: 'string', default: 'dist' },
  },
});

const out = values.out;
const publicDir = join(import.meta.dir, '../public');
const files = buildSite(await loadContent(values.content));

async function write(path: string, content: string | Blob): Promise<void> {
  const target = join(out, path);
  await mkdir(dirname(target), { recursive: true });
  await Bun.write(target, content);
}

await rm(out, { recursive: true, force: true });
for (const [path, content] of files) await write(path, content);
for await (const path of new Bun.Glob('**/*').scan({ cwd: publicDir })) {
  await write(path, Bun.file(join(publicDir, path)));
}
await write('elements.js', await bundleElements());
await write('sw.js', await bundleWorker());
