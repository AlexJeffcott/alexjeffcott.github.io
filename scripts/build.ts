import { mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { loadAbout, loadPosts } from '../src/content.ts';
import { bundleElements } from '../src/bundle.ts';
import { buildSite } from '../src/site.tsx';
import type { Direction } from '../src/types.ts';

const { values } = parseArgs({
  options: {
    content: { type: 'string', default: 'content' },
    out: { type: 'string', default: 'dist' },
    dir: { type: 'string', default: 'ltr' },
  },
});

if (values.dir !== 'ltr' && values.dir !== 'rtl') {
  throw new Error(`--dir must be ltr or rtl, got ${values.dir}`);
}
const direction: Direction = values.dir;
const out = values.out;

const files = buildSite(
  await loadPosts(values.content),
  await loadAbout(values.content),
  direction,
);

await rm(out, { recursive: true, force: true });
for (const [path, content] of files) {
  const target = join(out, path);
  await mkdir(dirname(target), { recursive: true });
  await Bun.write(target, content);
}
await Bun.write(join(out, 'style.css'), Bun.file(join(import.meta.dir, '../public/style.css')));
await Bun.write(join(out, 'elements.js'), await bundleElements());
