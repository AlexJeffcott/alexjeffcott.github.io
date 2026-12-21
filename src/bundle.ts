import { join } from 'node:path';

async function bundle(entry: string, format: 'esm' | 'iife'): Promise<string> {
  const result = await Bun.build({
    entrypoints: [join(import.meta.dir, entry)],
    target: 'browser',
    format,
    minify: true,
  });
  if (!result.success) {
    throw new Error(`${entry} bundle failed: ${result.logs.map(String).join('; ')}`);
  }
  const [output] = result.outputs;
  if (output === undefined) throw new Error(`${entry} bundle produced no output`);
  return output.text();
}

export const bundleElements = (): Promise<string> => bundle('client/elements.ts', 'esm');

export const bundleWorker = (): Promise<string> => bundle('worker/service-worker.ts', 'iife');
