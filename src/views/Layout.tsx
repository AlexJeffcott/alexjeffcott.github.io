import type { ComponentChildren } from 'preact';
import type { LayoutProps } from '../types.ts';

export function Layout(props: LayoutProps & { children: ComponentChildren }) {
  return (
    <html lang={props.lang} dir={props.dir}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{props.title}</title>
        <meta name="author" content={props.author} />
        {props.description === undefined ? null : (
          <meta name="description" content={props.description} />
        )}
        <meta property="og:title" content={props.pageTitle} />
        <meta property="og:site_name" content={props.siteName} />
        {props.publishedTime === undefined ? null : (
          <meta property="article:published_time" content={props.publishedTime} />
        )}
        <link rel="stylesheet" href={props.stylesheetHref} />
        <script type="module" src={props.scriptHref}></script>
        <link rel="manifest" href={props.manifestHref} />
        <meta
          name="theme-color"
          content={props.themeColours.light}
          media="(prefers-color-scheme: light)"
        />
        <meta
          name="theme-color"
          content={props.themeColours.dark}
          media="(prefers-color-scheme: dark)"
        />
        <link rel="icon" href={props.icon.href} sizes={props.icon.sizes} type={props.icon.type} />
        <link rel="apple-touch-icon" href={props.touchIconHref} />
        <link
          rel="alternate"
          type="application/atom+xml"
          href={props.feedHref}
          title={props.feedTitle}
        />
        {props.alternates.map((alternate) => (
          <link
            key={alternate.hreflang}
            rel="alternate"
            hreflang={alternate.hreflang}
            href={alternate.href}
          />
        ))}
      </head>
      <body>
        <a class="skip-link" href="#content">
          {props.skipLabel}
        </a>
        <header>
          <nav aria-label={props.navLabel}>
            <ul role="list">
              {props.navItems.map((item) => (
                <li key={item.href}>
                  <a href={item.href} aria-current={item.current ? 'page' : undefined}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={props.languagesLabel} class="languages">
            <ul role="list">
              {props.languageLinks.map((link) => (
                <li key={link.lang}>
                  <a href={link.href} hreflang={link.lang} lang={link.lang} dir={link.dir}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        <main id="content" tabindex={-1}>
          {props.children}
        </main>
      </body>
    </html>
  );
}
