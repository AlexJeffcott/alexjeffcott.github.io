import { mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { bundleElements } from '../src/bundle.ts';
import { loadContent } from '../src/content.ts';
import { buildSite } from '../src/site.tsx';

const { values } = parseArgs({
  options: {
    content: { type: 'string', default: 'content' },
    out: { type: 'string', default: 'dist' },
  },
});

const out = values.out;
const files = buildSite(await loadContent(values.content));

await rm(out, { recursive: true, force: true });
for (const [path, content] of files) {
  const target = join(out, path);
  await mkdir(dirname(target), { recursive: true });
  await Bun.write(target, content);
}
await Bun.write(join(out, 'style.css'), Bun.file(join(import.meta.dir, '../public/style.css')));
await Bun.write(join(out, 'elements.js'), await bundleElements());
