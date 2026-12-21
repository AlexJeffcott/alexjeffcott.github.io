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

## Content

- `content/posts/<address>.md`: a post. Front matter `title`, `published` (YYYY-MM-DD), `summary`, optional `draft`. The file name is the address.
- `content/about.md`: the About page.
- `features/fixtures/content/`: the content the end-to-end tests build.
- Strings live in `src/strings/en-GB.ts`. Views in `src/views/` take props and hold no logic.

## Deploy

Decided (fairledger decision D3, project `alexjeffcott-github-io`): the built `dist/` is pushed to a `gh-pages` branch. `main` holds source only. Pages serves `gh-pages`, path `/`.

- `bun run deploy`: refuses unless on a clean `main`; runs every check (type, lint, format, unit, e2e, gitleaks, `bun audit`, osv-scanner, semgrep); builds; smoke-tests a local server; pushes `gh-pages`; reads the Pages source; pushes `main`; waits for the Pages build; smoke-tests the live site. It stops at the first failure and prints that step's output.
- `bun run deploy --dry-run`: the same up to the local smoke test, then builds the `gh-pages` commit without pushing and prints its sha, tree, the remote `gh-pages` sha and the Pages source.
- `bun run smoke <baseUrl> [--bust <token>]`: checks a running copy against `content/`. `--bust` adds `?v=<token>`, because Pages caches for about 10 minutes by query string.
- One-time switch, by hand, when the Pages source is still `main`: `gh api -X PUT repos/AlexJeffcott/alexjeffcott.github.io/pages -f "source[branch]=gh-pages" -f "source[path]=/"`.
- Order: push `gh-pages`, switch the source, then push `main`. The deploy stops with this command before pushing `main` if the source is wrong.
