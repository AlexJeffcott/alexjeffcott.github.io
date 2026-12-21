import { parseArgs } from 'node:util';
import { handler } from '../src/serve.ts';

const { values } = parseArgs({
  options: {
    root: { type: 'string', default: 'dist' },
    port: { type: 'string', default: '4000' },
  },
});

const server = Bun.serve({
  hostname: '127.0.0.1',
  port: Number(values.port),
  fetch: handler(values.root),
});

console.log(`Serving ${values.root} at ${server.url}`);
