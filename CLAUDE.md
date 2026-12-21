# alexjeffcott.github.io

Personal static site and blog. Bun, TypeScript, Preact rendered to static HTML at build time. Every page reads completely without JavaScript. JavaScript only adds behaviour.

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

- `content/posts/<address>.html`: a post. Front matter `title`, `published` (YYYY-MM-DD), `summary`, optional `draft`, then an HTML fragment as the body. The file name is the address.
- `content/about.html`: the About page, same shape without the post fields.
- `<code-sample src="path"></code-sample>`: expands at build time to a `<copy-code role="figure" aria-label="Code sample: <file name>">` (see Client) around `<pre dir="ltr" tabindex="0"><code class="language-<ext>">`, holding the file's text, escaped. The element must be empty. `src` resolves relative to the directory of the file that holds the element (`content/posts/` for posts, `content/` for About) and must stay inside `content/`. Sample files are not linted or type-checked (`tsconfig.json` excludes `content` and `features/fixtures`; `bun run lint` lists its paths).
- The build refuses: `<script>`, `<style>` (Preact escapes its text, so CSS goes in `public/style.css`), any `on*` attribute, `srcdoc`, a `javascript:` URL in `href`, `src`, `action`, `formaction`, `data` or `xlink:href`, a `<code-sample>` with no `src`, with content, or with a `src` outside `content/`; an `<h1>` (the page title is the only one); a heading more than one level below the heading before it (the first is `<h2>`); an `<img>` with no `alt` (`alt=""` for decoration); a `<table>` with no `<th>`. Comments are dropped. A `<code>`, `<kbd>`, `<samp>` or `<pre>` with no `dir` gets `dir="ltr"`, so code stays left to right in reader view, which drops the CSS.
- Custom elements (names with a hyphen) pass through with their attributes. One that `src/client/` does not define gets no behaviour. Every custom element has default `display: inline` (set it in `public/style.css`) and no ARIA role (add `role`, or put a native element inside).
- Join a number to its unit with `&#8239;` (narrow no-break space): `200&#8239;ms`. Charter's `&nbsp;` is 5.6 px wider than its space in Chromium and Firefox.
- `features/fixtures/content/`: the content the end-to-end tests build.
- Strings live in `src/strings/en-GB.ts`. Views in `src/views/` take props and hold no logic.

## Reader view and screen readers

- Each page head has `author`, `og:title` (the page title without the site name) and `og:site_name`; posts add `description` (the `summary`) and `article:published_time`, the home page adds `description`. Readability reads these for the reader-view title, byline, excerpt and date.
- A post is one `<article class="body">` holding the `<h1>`, the date line and the body. Readability keeps the children of the element it picks, and drops a short sibling, so the date line must be inside it.
- `features/reading-in-reader-view.feature` runs Readability (the library of Firefox reader view) in all three browsers, and Firefox's own `about:reader` (`@firefox-only`). Firefox offers reader view only for enough paragraph text, so the fixture post and About page are full length. Safari Reader is not tested.
- `features/reading-with-a-screen-reader.feature` checks the accessibility tree with Playwright aria snapshots. Lists with `list-style: none` have `role="list"`, because WebKit drops their list role for VoiceOver.

## Client

Decided (fairledger decision D5). `src/client/elements.ts` is bundled by `bun run build` into `dist/elements.js` (`src/bundle.ts`) and loaded by `<script type="module">` in the head.

- Custom elements use the light DOM. The build writes the markup; JavaScript only adds behaviour to it.
- Set up in `connectedCallback`; remove listeners and dispose effects in `disconnectedCallback`. Read no children or attributes in the constructor.
- State is in `signal`s from `@preact/signals-core`; an `effect` updates the DOM.
- No `innerHTML`, `outerHTML` or `insertAdjacentHTML`. No user-facing string: the build puts labels into the markup from `src/strings/en-GB.ts`.
- `<copy-code>` wraps every `<code-sample>`: a `hidden` button that the element shows when `navigator.clipboard.writeText` exists, the `<pre>`, and a `role="status"` span that gets the `data-copied` or `data-failed` text.
- Speculation rules (decisions D8, D10): `src/client/speculation-rules.ts` appends `<script type="speculationrules">` to the head at run time, through `textContent`. No `dangerouslySetInnerHTML` (D4); semgrep blocks it. Chrome turns prerendering off while DevTools is attached, so `features/opening-pages-early.feature` proves the prefetch only, in Chromium only (`@chromium-only`).

## Deploy

Decided (fairledger decision D3, project `alexjeffcott-github-io`): the built `dist/` is pushed to a `gh-pages` branch. `main` holds source only. Pages serves `gh-pages`, path `/`.

- `bun run deploy`: refuses unless on a clean `main`; runs every check (type, lint, format, unit, e2e, gitleaks, `bun audit`, osv-scanner, semgrep); builds; smoke-tests a local server; runs `bun run a11y` on it; pushes `gh-pages`; reads the Pages source; pushes `main`; waits for the Pages build of the `gh-pages` commit, and requests one (`POST /pages/builds`) at once if nothing was pushed, or after 60 seconds if no build starts; smoke-tests the live site. It stops at the first failure and prints that step's output.
- `bun run deploy --dry-run`: the same up to the local accessibility check, then builds the `gh-pages` commit without pushing and prints its sha, tree, the remote `gh-pages` sha and the Pages source.
- `bun run smoke <baseUrl> [--bust <token>]`: checks a running copy against `content/`. `--bust` adds `?v=<token>`, because Pages caches for about 10 minutes by query string.
- `bun run a11y <baseUrl> [--content <dir>]`: runs axe-core (WCAG 2.2 AA) on the home page, every published post, About and the page-not-found page of a running copy, in chromium, firefox and webkit, light and dark. Fails on any violation. The e2e runs the same rules on the fixtures; this runs them on the real content.
- One-time switch, by hand, when the Pages source is still `main`: `gh api -X PUT repos/AlexJeffcott/alexjeffcott.github.io/pages -f "source[branch]=gh-pages" -f "source[path]=/"`.
- Order: push `gh-pages`, switch the source, then push `main`. The deploy stops with this command before pushing `main` if the source is wrong.
