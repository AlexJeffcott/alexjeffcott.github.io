import AxeBuilder from '@axe-core/playwright';
import {
  expect,
  type Browser,
  type BrowserContext,
  type Page,
  type Response,
} from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test as base, createBdd } from 'playwright-bdd';
import { describeViolation, WCAG_22_AA } from '../../src/accessibility.ts';
import { loadContent } from '../../src/content.ts';
import { planSite } from '../../src/plan.ts';
import { handler } from '../../src/serve.ts';
import type { Content, Direction, LanguagePlan, SitePlan } from '../../src/types.ts';
import { PORT } from './ports.ts';

export const FIXTURE_CONTENT = 'features/fixtures/content';
export const TEST_SITE = '.test-site';
const READABILITY = 'node_modules/@mozilla/readability';

export type Scheme = 'light' | 'dark';
export type Edge = 'left' | 'right';

const DIRECTIONS: Record<string, Direction> = { 'left-to-right': 'ltr', 'right-to-left': 'rtl' };

export const directionNamed = (name: string): Direction => {
  const direction = DIRECTIONS[name];
  if (direction === undefined) throw new Error(`Unknown direction "${name}"`);
  return direction;
};

const LANGUAGES: Record<string, string> = { English: 'en-GB', Italian: 'it-IT', Arabic: 'ar' };

export const localeNamed = (name: string): string => {
  const locale = LANGUAGES[name];
  if (locale === undefined) throw new Error(`Unknown language "${name}"`);
  return locale;
};

export type AppIcon = { src: string; sizes: string; type: string; purpose: string };

export type AppManifest = Record<string, unknown> & { icons: AppIcon[] };

type OwnServer = { server: ReturnType<typeof Bun.serve>; rewrites: Map<string, [string, string]> };

export type ReaderView = {
  offered: boolean;
  title: string | null;
  byline: string | null;
  siteName: string | null;
  excerpt: string | null;
  publishedTime: string | null;
  dir: string | null;
  text: string;
  navigations: number;
  buttons: number;
  codeDirections: (string | null)[];
};

export class Visitor {
  language = 'en-GB';
  scheme: Scheme | undefined;
  response: Response | null = null;
  clipboard: 'accepting' | 'refusing' | undefined;
  speculativePurpose: string | undefined;
  opened: boolean | undefined;
  private ownServer: OwnServer | undefined;
  private site: { content: Content; plan: SitePlan } | undefined;
  private reader: { url: string; view: ReaderView } | undefined;
  private readonly extraContexts: BrowserContext[] = [];

  constructor(
    public page: Page,
    private readonly browser: Browser,
    private readonly browserName: string,
  ) {}

  async runWithoutJavaScript(): Promise<void> {
    const context = await this.browser.newContext({ javaScriptEnabled: false });
    this.extraContexts.push(context);
    this.page = await context.newPage();
  }

  async close(): Promise<void> {
    for (const context of this.extraContexts) await context.close();
    this.extraContexts.length = 0;
    await this.ownServer?.server.stop(true);
  }

  goOnline(): void {
    const rewrites = new Map<string, [string, string]>();
    const serve = handler(TEST_SITE);
    const server = Bun.serve({
      hostname: '127.0.0.1',
      port: 0,
      fetch: async (request) => {
        const response = await serve(request);
        const headers = new Headers(response.headers);
        headers.set('cache-control', 'no-cache');
        const rewrite = rewrites.get(new URL(request.url).pathname);
        const body =
          rewrite === undefined
            ? response.body
            : (await response.text()).replace(rewrite[0], rewrite[1]);
        return new Response(body, { status: response.status, headers });
      },
    });
    this.ownServer = { server, rewrites };
  }

  async loseConnection(): Promise<void> {
    if (this.ownServer === undefined)
      throw new Error('The visitor is not on a server they can lose');
    await this.ownServer.server.stop(true);
  }

  changeHeading(path: string, from: string, to: string): void {
    if (this.ownServer === undefined)
      throw new Error('The visitor is not on a server we can change');
    this.ownServer.rewrites.set(path, [`>${from}</h1>`, `>${to}</h1>`]);
  }

  async waitUntilKept(): Promise<void> {
    const kept = () =>
      this.page.evaluate(async () => {
        const page = new URL(location.href);
        page.hash = '';
        const sheet = document.querySelector<HTMLLinkElement>('link[rel="stylesheet"]');
        const urls = [page.href, sheet?.href ?? ''];
        const responses = await Promise.all(urls.map((url) => caches.match(url)));
        return responses.every((response) => response !== undefined);
      });
    await expect.poll(kept, { timeout: 10_000, intervals: [100] }).toBe(true);
  }

  async tryOpen(path: string): Promise<void> {
    await this.page.goto('about:blank');
    try {
      await this.open(path);
      this.opened = true;
    } catch {
      this.opened = false;
    }
  }

  async showsSitePage(): Promise<boolean> {
    return this.opened === true && (await this.page.locator('main#content').count()) === 1;
  }

  async hasStyles(): Promise<boolean> {
    return this.page.evaluate(() => {
      const link = document.querySelector<HTMLLinkElement>('link[rel="stylesheet"]');
      return (link?.sheet?.cssRules.length ?? 0) > 0;
    });
  }

  async appManifest(): Promise<AppManifest> {
    const href = await this.page.locator('head link[rel="manifest"]').getAttribute('href');
    if (href === null) throw new Error('The page names no app manifest');
    const response = await this.page.request.get(new URL(href, this.page.url()).href);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/manifest+json');
    return (await response.json()) as AppManifest;
  }

  async iconSizes(sources: string[]): Promise<string[]> {
    return this.page.evaluate(
      (urls) =>
        Promise.all(
          urls.map(async (url) => {
            const image = new Image();
            image.src = url;
            await image.decode();
            return `${image.naturalWidth}x${image.naturalHeight}`;
          }),
        ),
      sources,
    );
  }

  async sampleText(path: string): Promise<string> {
    const raw = await readFile(join(FIXTURE_CONTENT, 'posts', path), 'utf8');
    return raw.endsWith('\n') ? raw.slice(0, -1) : raw;
  }

  async stubClipboard(mode: 'accepting' | 'refusing'): Promise<void> {
    this.clipboard = mode;
    await this.page.evaluate((refuse) => {
      const written: string[] = [];
      Reflect.set(window, 'writtenToClipboard', written);
      Object.defineProperty(navigator.clipboard, 'writeText', {
        configurable: true,
        value: (text: string) => {
          if (refuse) return Promise.reject(new DOMException('refused', 'NotAllowedError'));
          written.push(text);
          return Promise.resolve();
        },
      });
    }, mode === 'refusing');
  }

  async writtenToClipboard(): Promise<string[]> {
    return this.page.evaluate(() => Reflect.get(window, 'writtenToClipboard') as string[]);
  }

  async focusCopyButton(): Promise<void> {
    const button = this.page.getByRole('button', { name: 'Copy code' });
    const limit = 12;
    for (let presses = 0; presses < limit; presses += 1) {
      await this.pressTab();
      if (await button.evaluate((element) => element === document.activeElement)) return;
    }
    throw new Error(`The copy button did not receive focus within ${limit} Tab presses`);
  }

  get baseUrl(): string {
    return this.ownServer?.server.url.origin ?? `http://127.0.0.1:${PORT}`;
  }

  async fixtureSite(): Promise<{ content: Content; plan: SitePlan }> {
    if (this.site === undefined) {
      const content = await loadContent(FIXTURE_CONTENT);
      this.site = { content, plan: planSite(content) };
    }
    return this.site;
  }

  async languagePlan(): Promise<LanguagePlan> {
    const { plan } = await this.fixtureSite();
    const page = plan.languages.find((candidate) => candidate.language.locale === this.language);
    if (page === undefined) throw new Error(`The fixture site has no language ${this.language}`);
    return page;
  }

  async pathOfPost(title: string): Promise<string> {
    const { plan } = await this.fixtureSite();
    const listed = [...plan.versions.values()]
      .flat()
      .find((candidate) => candidate.version.title === title);
    if (listed === undefined) throw new Error(`No published fixture post titled "${title}"`);
    return listed.path;
  }

  async pathOf(pageName: string): Promise<string> {
    if (pageName === 'home page') return (await this.languagePlan()).home;
    if (pageName === 'about page') return (await this.languagePlan()).about.path;
    if (pageName === 'page-not-found page') return '/no-such-page/';
    const post = /^post "(.+)"$/.exec(pageName);
    if (post?.[1] !== undefined) return this.pathOfPost(post[1]);
    throw new Error(`Unknown page "${pageName}"`);
  }

  siteNavigation() {
    return this.page.getByRole('banner').getByRole('navigation').first();
  }

  languageNavigation() {
    return this.page.getByRole('banner').getByRole('navigation').nth(1);
  }

  async open(path: string): Promise<void> {
    if (this.scheme !== undefined) await this.page.emulateMedia({ colorScheme: this.scheme });
    this.response = await this.page.goto(`${this.baseUrl}${path}`);
  }

  async openPage(pageName: string): Promise<void> {
    await this.open(await this.pathOf(pageName));
  }

  async pointAtThenOpen(title: string): Promise<void> {
    const link = this.page.getByRole('main').getByRole('link', { name: title });
    const path = await link.getAttribute('href');
    const early = this.page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === path &&
        (response.request().headers()['sec-purpose'] ?? '').includes('prefetch'),
      { timeout: 5_000 },
    );
    await link.hover();
    const response = await early;
    await response.finished();
    this.speculativePurpose = response.request().headers()['sec-purpose'];
    await link.click();
  }

  async deliveredEarly(): Promise<boolean> {
    return this.page.evaluate(() => {
      const [entry] = performance.getEntriesByType('navigation') as (PerformanceNavigationTiming & {
        activationStart: number;
      })[];
      if (entry === undefined) return false;
      return entry.activationStart > 0 || entry.deliveryType === 'navigational-prefetch';
    });
  }

  async pressTab(): Promise<void> {
    const key = this.browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
    await this.page.keyboard.press(key);
  }

  async readerView(): Promise<ReaderView> {
    const url = this.page.url();
    if (this.reader?.url === url) return this.reader.view;
    const scripts = await Promise.all(
      ['Readability.js', 'Readability-readerable.js'].map((name) =>
        readFile(join(READABILITY, name), 'utf8'),
      ),
    );
    await this.page.addScriptTag({ content: scripts.join('\n') });
    const view = await this.page.evaluate((): ReaderView => {
      type Article = {
        title: string | null;
        byline: string | null;
        siteName: string | null;
        excerpt: string | null;
        publishedTime: string | null;
        dir: string | null;
        content: string | null;
      };
      const scope = window as unknown as {
        isProbablyReaderable: (doc: Document) => boolean;
        Readability: new (doc: Document) => { parse: () => Article | null };
      };
      const offered = scope.isProbablyReaderable(document);
      const article = new scope.Readability(document.cloneNode(true) as Document).parse();
      const content = new DOMParser().parseFromString(article?.content ?? '', 'text/html');
      return {
        offered,
        title: article?.title ?? null,
        byline: article?.byline ?? null,
        siteName: article?.siteName ?? null,
        excerpt: article?.excerpt ?? null,
        publishedTime: article?.publishedTime ?? null,
        dir: article?.dir ?? null,
        text: (content.body.textContent ?? '').replace(/\s+/g, ' ').trim(),
        navigations: content.querySelectorAll('nav').length,
        buttons: content.querySelectorAll('button').length,
        codeDirections: [...content.querySelectorAll('pre, code')].map(
          (code) => code.closest('[dir]')?.getAttribute('dir') ?? null,
        ),
      };
    });
    this.reader = { url, view };
    return view;
  }

  async openInFirefoxReaderView(pageName: string): Promise<void> {
    const address = `${this.baseUrl}${await this.pathOf(pageName)}`;
    await this.page.goto(`about:reader?url=${encodeURIComponent(address)}`);
    await this.page.locator('.moz-reader-content > *').first().waitFor();
    const view = await this.page.evaluate((): ReaderView => {
      const content = document.querySelector('.moz-reader-content');
      if (content === null) throw new Error('Firefox reader view shows no content');
      return {
        offered: true,
        title: document.querySelector('.reader-title')?.textContent ?? null,
        byline: document.querySelector('.credits')?.textContent ?? null,
        siteName: null,
        excerpt: null,
        publishedTime: null,
        dir: document.querySelector('.container')?.getAttribute('dir') ?? null,
        text: (content.textContent ?? '').replace(/\s+/g, ' ').trim(),
        navigations: content.querySelectorAll('nav').length,
        buttons: content.querySelectorAll('button').length,
        codeDirections: [...content.querySelectorAll('pre, code')].map(
          (code) => code.closest('[dir]')?.getAttribute('dir') ?? null,
        ),
      };
    });
    this.reader = { url: this.page.url(), view };
  }

  async textBelowTitle(): Promise<string> {
    return this.page.evaluate(() => {
      const main = document.querySelector('main');
      const scope = main?.querySelector('article') ?? main;
      if (!scope) throw new Error('No main content');
      const copy = scope.cloneNode(true) as Element;
      for (const element of copy.querySelectorAll('h1, button, token-race')) element.remove();
      return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
    });
  }

  async accessibilityViolations(): Promise<string[]> {
    const result = await new AxeBuilder({ page: this.page }).withTags(WCAG_22_AA).analyze();
    return result.violations.map(describeViolation);
  }

  async headingEdges() {
    return this.page.evaluate(() => {
      const main = document.querySelector('main');
      const heading = main?.querySelector('h1');
      if (!main || !heading) throw new Error('No main heading');
      const range = document.createRange();
      range.selectNodeContents(heading);
      const text = range.getBoundingClientRect();
      const container = main.getBoundingClientRect();
      return {
        textLeft: text.left,
        textRight: text.right,
        containerLeft: container.left,
        containerRight: container.right,
      };
    });
  }

  async expectHeadingAt(edge: Edge): Promise<void> {
    const box = await this.headingEdges();
    const tolerance = 1;
    if (edge === 'left') {
      expect(Math.abs(box.textLeft - box.containerLeft)).toBeLessThanOrEqual(tolerance);
      expect(box.containerRight - box.textRight).toBeGreaterThan(tolerance);
    } else {
      expect(Math.abs(box.containerRight - box.textRight)).toBeLessThanOrEqual(tolerance);
      expect(box.textLeft - box.containerLeft).toBeGreaterThan(tolerance);
    }
  }
}

export const test = base.extend<{ visitor: Visitor }>({
  visitor: async ({ page, browser, browserName }, use) => {
    const visitor = new Visitor(page, browser, browserName);
    await use(visitor);
    await visitor.close();
  },
});

export const { Given, When, Then } = createBdd(test);
