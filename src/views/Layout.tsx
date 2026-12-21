import type { ComponentChildren } from 'preact';
import type { LayoutProps } from '../types.ts';

export function Layout(props: LayoutProps & { children: ComponentChildren }) {
  return (
    <html lang={props.lang} dir={props.dir}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{props.title}</title>
        <link rel="stylesheet" href={props.stylesheetHref} />
        <script type="module" src={props.scriptHref}></script>
        <script
          type="speculationrules"
          dangerouslySetInnerHTML={{ __html: props.speculationRules }}
        ></script>
        <link
          rel="alternate"
          type="application/atom+xml"
          href={props.feedHref}
          title={props.feedTitle}
        />
      </head>
      <body>
        <a class="skip-link" href="#content">
          {props.skipLabel}
        </a>
        <header>
          <nav aria-label={props.navLabel}>
            <ul>
              {props.navItems.map((item) => (
                <li key={item.href}>
                  <a href={item.href} aria-current={item.current ? 'page' : undefined}>
                    {item.label}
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
