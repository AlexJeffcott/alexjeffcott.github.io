# What runs in one ordinary page, or answers to it?

All sources read 2026-12-22. "Mark" is relative to the claim "web applications are distributed systems". "u" means the page shows no date. Quotes marked (agent) come from a research agent and were not re-checked.

This file exists because the objection "one server decides" is naive. Ordinary projects have a web server and a separate API. Larger ones have many services and databases. The page also holds vendor scripts, embedded apps and other tabs of itself.

## 1. Several services

| Finding                                                                                                                     | Source                                                                                                                  | Mark     |
| --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------- |
| Each service keeps its own data. "Each service manages its own private data store"                                          | [Microsoft](https://learn.microsoft.com/en-us/azure/architecture/microservices/design/data-considerations), 29 Sep 2026 | supports |
| No ordinary transaction covers several owners. "atomic transactions cannot span entities"                                   | [Pat Helland](https://ics.uci.edu/~cs223/papers/cidr07p15.pdf), 2007, on very large systems                             | supports |
| The user sees it. "it refreshes your screen and the update is missing"                                                      | [Martin Fowler](https://martinfowler.com/articles/microservice-trade-offs.html), 1 Jul 2015                             | supports |
| With no gateway, "Clients must track multiple endpoints and handle failures resiliently"                                    | [Microsoft](https://learn.microsoft.com/en-us/azure/architecture/microservices/design/gateway), 24 Jan 2026             | supports |
| A gateway for the frontend moves the work, but the client must still "interpret a partial response and render it correctly" | [Sam Newman](https://samnewman.io/patterns/architectural/bff/), 18 Nov 2015                                             | supports |
| Hosted login gives a small app a second store. "syncing data via webhooks is eventually consistent"                         | [Clerk](https://clerk.com/docs/guides/development/webhooks/syncing), u                                                  | supports |
| Hosted payment: do not rely on the landing page, "because it's not guaranteed customers visit that page"                    | [Stripe](https://docs.stripe.com/checkout/fulfillment.md?ui=full-page), u                                               | supports |
| 35% of developers asked work on microservices, 38% on client-server apps, 24% on monoliths. Answers overlap                 | [Docker survey](https://www.docker.com/blog/2025-docker-state-of-app-dev/), 10 Jul 2025                                 | neutral  |
| "you shouldn't start a new project with microservices"                                                                      | [Martin Fowler](https://martinfowler.com/bliki/MonolithFirst.html), 3 Jun 2015                                          | against  |

No source found gives a typical number of services behind a web app.

What is left of "one server decides" (our reasoning): each fact often has one owner, and the browser does not vote. But no part of the system need know the whole state, and the page can be the only place where the answers meet. A refresh does not promise a consistent page.

## 2. Vendor code inside the page

| Finding                                                                                                                                                                                       | Source                                                                                                           | Mark     |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | -------- |
| Third parties are on 90% or more of pages. They load each other: median chain depth is 3                                                                                                      | [Web Almanac 2025](https://almanac.httparchive.org/en/2025/third-parties)                                        | supports |
| **Best incident.** Pitch had cancelled a vendor. The vendor's CDN then served different code: "the new payload was missing a function our code calls". The app was unusable for about an hour | [Pitch](https://pitch.com/blog/incident-report-may-2026), 13 May 2026                                            | supports |
| An error-tracking SDK changed the app's own `fetch` errors and broke its retry logic. Maintainer: "apologies for the break"                                                                   | [Sentry issue 27293](https://github.com/getsentry/sentry-javascript/issues/27293), 9 Dec 2026                    | supports |
| If a CDN copy is blocked, calls to it fail and "may cause your application to behave unexpectedly"                                                                                            | [Sentry](https://docs.sentry.io/platforms/javascript/troubleshooting/), u                                        | supports |
| Tracing headers added to the app's requests need a change on the API: they "are not CORS-safelisted"                                                                                          | [Datadog](https://docs.datadoghq.com/real_user_monitoring/correlate_with_other_telemetry/apm/), u                | supports |
| Vendor settings can change with no deploy. They apply at "the next initialization"                                                                                                            | [Datadog](https://docs.datadoghq.com/real_user_monitoring/remote_configuration/), u                              | supports |
| Flags evaluated on server and client get "two chances to disagree"                                                                                                                            | [PostHog](https://posthog.com/learn/feature-flags/pocket-guide/server-and-client), u                             | supports |
| Flag vendor outage: browser SDKs "were unable to receive flag updates"                                                                                                                        | [LaunchDarkly](https://launchdarkly.com/blog/what-happened-what-we-learned-and-how-were-improving/), 28 Oct 2025 | supports |
| Vendors plan for failure. With no network, "every feature evaluates to null", and nothing throws                                                                                              | [GrowthBook](https://docs.growthbook.io/lib/js), u                                                               | against  |
| A tag manager changes the page "without changing your website's code"                                                                                                                         | [Google](https://support.google.com/tagmanager/answer/6102821), u                                                | supports |

Pitch is the modern form of Lamport's 1987 remark: a dependency that the team had forgotten made the app unusable.

Not found: an outage at Sentry, Datadog, GrowthBook or LaunchDarkly that broke the host page for all customers.

## 3. An embedded app

| Finding                                                                                                      | Source                                                                                                                    | Mark     |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- | -------- |
| Whole products work this way. "Your app renders its UI in an iframe"                                         | [Shopify](https://shopify.dev/docs/api/app-home), u                                                                       | supports |
| Frames from different sites "can live in different processes but need a way to route messages to each other" | [Chromium](https://www.chromium.org/developers/design-documents/oop-iframes/), u                                          | supports |
| No receipt. "it is not possible for the caller of postMessage to detect" that a handler failed               | [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage), 4 Sep 2026                                    | supports |
| Lost message: the parent spoke before the child listened. Fix: "The child now initiates the handshake"       | [Penpal issue 7](https://github.com/Aaronius/penpal/issues/7), 2017                                                       | supports |
| Versions differ after a deploy: "we have cached the child scripts"                                           | [zoid issue 225](https://github.com/krakenjs/zoid/issues/225), 2 Apr 2019                                                 | supports |
| The host sets a time limit. With no signal in 30 seconds, "Teams assumes that your app has timed out"        | [Microsoft Teams](https://learn.microsoft.com/en-us/microsoftteams/platform/tabs/how-to/create-tab-pages/content-page), u | supports |
| Login is separate: "third-party cookies aren't reliably available"                                           | [Shopify](https://shopify.dev/docs/apps/build/authentication-authorization/session-tokens), u                             | supports |
| Messages are not reordered. A browser "would never process events from any one task source out of order"     | [WHATWG HTML](https://html.spec.whatwg.org/multipage/webappapis.html), Dec 2026                                           | against  |
| Frames of the same origin share a process and can reach into each other                                      | [Chromium](https://chromium.googlesource.com/chromium/src/+/main/docs/process_model_and_site_isolation.md), u (agent)     | against  |

So the origin decides. An embedded app from another site is a separate process that can only send messages. A same-origin frame is close to one program, but it can still be a second app that refreshes the same token.

Not verified: the share of pages that hold an iframe, and any public report of a host and a frame that both refresh one token.

## 4. Several tabs, and split view

Several tabs of one app are normal use.

| Finding                                                                                                                                                                                                              | Source                                                                                                              | Mark     |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------- |
| Most users in a logging study "use multiple tabs basically all the time". 2014, small sample, tabs of any site                                                                                                       | [DOBBS study](https://arxiv.org/pdf/1402.5255)                                                                      | supports |
| **Notion ran into this at scale.** Each tab wrote to one local SQLite file and some files were corrupted: "we strongly suspected that the corruption was due to poor concurrency handling" of the browser's file API | [Notion](https://www.notion.com/blog/how-we-sped-up-notion-in-the-browser-with-wasm-sqlite), 10 Jul 2024            | supports |
| Notion's fix: one active tab does all the work, the others send it their queries, and "the SharedWorker knows to select a new active tab" when it closes. Web Locks lowered the corruption, but not enough           | Same                                                                                                                | supports |
| GitHub's pages hold three ready messages: signed in, signed out, and switched accounts "in another tab or window". Its script opens a `BroadcastChannel` named `stale-session` and can start a `SharedWorker`        | HTML and JavaScript of a public issue page on github.com, read 22 Dec 2026                                          | supports |
| Chrome shows two tabs side by side since version 145                                                                                                                                                                 | [Google](https://blog.google/products-and-platforms/products/chrome/chrome-productivity-improvements/), 19 Feb 2026 | neutral  |

Notion's design is leader election with failure detection (our name for it; Notion does not use the term in the parts we read). It is a standard distributed systems method, inside one browser.

### Split view breaks a common fix

The usual cure for a stale tab is to load fresh data when the user returns to it.

- A page is `visible` when it is "at least partially visible". W3C, <https://www.w3.org/TR/page-visibility-2/>.
- TanStack Query listens for `visibilitychange` only: [focusManager.ts](https://raw.githubusercontent.com/TanStack/query/main/packages/query-core/src/focusManager.ts).
- SWR listens for `visibilitychange` and `focus`: [web-preset.ts](https://raw.githubusercontent.com/vercel/swr/main/src/_internal/utils/web-preset.ts).

**Tested on 22 December 2026** in Chrome for Testing 161.0.8219.4 on macOS, with TanStack Query 5.108.9 and SWR 2.5.1 at their default settings. Two tabs of one page showed the same data. The server's data changed before each move from one tab to the other.

| Moves between the tabs | TanStack Query refetched | SWR refetched | `visibilitychange` | `focus` |
| ---------------------- | ------------------------ | ------------- | ------------------ | ------- |
| Normal tabs, 2 moves   | 2                        | 2             | Fired              | Fired   |
| Split view, 4 moves    | **0**                    | 4             | Did not fire       | Fired   |

In split view both tabs stayed `visible`, so TanStack Query went on showing old data. SWR refetched only in the tab that the user moved to. The other tab stayed old, in full view.

Limits: an extension made the split and the moves through the `chrome.tabs` API (`createSplit`, `update`), not a hand on the mouse. Edge, Firefox and Safari were not tested. TanStack Query lets an app supply its own focus listener, which can listen for `focus` too.
