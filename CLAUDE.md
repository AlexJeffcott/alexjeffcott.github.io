# alexjeffcott.github.io

Personal static site and blog. Bun, TypeScript, Preact rendered to static HTML at build time. No client JavaScript.

## Commands

| Command         | Does                                                                                         |
| --------------- | -------------------------------------------------------------------------------------------- |
| `bun run build` | Build `content/` into `dist/` (`--content`, `--out`, `--dir ltr\|rtl`)                       |
| `bun run serve` | Serve `dist/` like GitHub Pages (`--root`, `--port`)                                         |
| `bun run test`  | Unit tests (`bun test`)                                                                      |
| `bun run check` | Type check (`bun check`)                                                                     |
| `bun run fmt`   | Format (`bun fmt`)                                                                           |
| `bun run lint`  | Lint (`bun lint`, rules in `bunfig.toml`)                                                    |
| `bun run e2e`   | Build the fixtures in both directions, run `features/*.feature` in chromium, firefox, webkit |

Set `FIREFOX_EXECUTABLE` to a Firefox binary if Playwright's own download will not start.

## Content

- `content/posts/<address>.md`: a post. Front matter `title`, `published` (YYYY-MM-DD), `summary`, optional `draft`. The file name is the address.
- `content/about.md`: the About page.
- `features/fixtures/content/`: the content the end-to-end tests build.
- Strings live in `src/strings/en-GB.ts`. Views in `src/views/` take props and hold no logic.

## Deploy

Decided (fairledger decision D3, project `alexjeffcott-github-io`): the built `dist/` is pushed to a `gh-pages` branch. `main` holds source only. There is no deploy script yet.
