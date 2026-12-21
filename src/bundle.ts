import { join } from 'node:path';

export async function bundleElements(): Promise<string> {
  const result = await Bun.build({
    entrypoints: [join(import.meta.dir, 'client/elements.ts')],
    target: 'browser',
    minify: true,
  });
  if (!result.success) {
    throw new Error(`elements bundle failed: ${result.logs.map(String).join('; ')}`);
  }
  const [output] = result.outputs;
  if (output === undefined) throw new Error('elements bundle produced no output');
  return output.text();
}
