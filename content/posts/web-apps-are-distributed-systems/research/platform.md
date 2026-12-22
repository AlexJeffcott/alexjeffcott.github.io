# What browsers and libraries give today

All sources read 2026-12-22. Every finding is neutral to the claim unless marked. "u" means the page shows no date.

Support data: webstatus.dev and `@mdn/browser-compat-data` 8.1.14 (17 December 2026), reported by the research agent and not re-checked.

| Feature             | Chrome | Edge | Firefox | Safari | Use                               |
| ------------------- | ------ | ---- | ------- | ------ | --------------------------------- |
| Web Locks           | 69     | 79   | 96      | 15.4   | One holder at a time              |
| `BroadcastChannel`  | 54     | 79   | 38      | 15.4   | Messages between tabs             |
| `storage` event     | 1      | 15   | 45      | 4      | Notice of a change in another tab |
| `SharedWorker`      | 5      | 79   | 29      | 16     | One worker for several tabs       |
| Background Sync     | 49     | 79   | No      | No     | Send after the page closes        |
| `storage.persist()` | 55     | 79   | 57      | 15.2   | Ask to keep stored data           |

`SharedWorker` reached Chrome on Android only in version 148 (5 May 2026).

## Limits

- All of these work in one browser profile, on one device. None reaches the user's phone. (Our inference from the origin rules.)
- Web Locks: "no other script executing in the same origin can acquire the same lock". A request can also take a lock by force (`steal`). MDN, 3 April 2025. <https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API>
- `localStorage` has no lock: "authors are encouraged to assume that there is no locking mechanism". WHATWG HTML, 21 December 2026. <https://html.spec.whatwg.org/multipage/webstorage.html>
- A hidden tab can be frozen: "timers and fetch callbacks don't run". Google, 16 October 2026. <https://developer.chrome.com/docs/web-platform/page-lifecycle-api>. (supports: a participant can stop without notice)
- Stored data can go. With tracking prevention, Safari deletes script-written data of a site with no user interaction "in the last seven days of browser use". MDN, 5 January 2026. <https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria>. (supports: the client copy is not durable)
- An iframe from another site gets separate storage in Chrome (since 115) and Firefox (since 103). Google, 16 December 2026. <https://privacysandbox.google.com/cookies/storage-partitioning>. Not re-checked.

An outbox in IndexedDB, as the live post recommends, sends only while a page is open in Firefox and Safari, because they have no Background Sync.

## Libraries across tabs

| Library          | Behaviour                                                                | Source                                                                                                                |
| ---------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| TanStack Query   | Refetch on focus. The tab plugin is "currently in an experimental stage" | [Docs](https://raw.githubusercontent.com/TanStack/query/main/docs/framework/react/plugins/broadcastQueryClient.md), u |
| SWR              | Refetch on focus                                                         | [Docs](https://swr.vercel.app/docs/revalidation), u, not re-checked                                                   |
| Zustand          | A tab does not see what another writes, unless you add a listener        | [Docs](https://zustand.docs.pmnd.rs/reference/integrations/persisting-store-data), u, not re-checked                  |
| Auth0 SPA SDK    | Web Locks, with an older lock as a fallback                              | [Source](https://raw.githubusercontent.com/auth0/auth0-spa-js/main/src/lock.ts), u, not re-checked                    |
| Supabase auth-js | No lock since 2.107.0. The server resolves the race                      | See `real-failures.md`                                                                                                |
| Firebase Auth    | Sign-in is synchronised to all tabs                                      | [Docs](https://firebase.google.com/docs/auth/web/auth-state-persistence), 18 December 2026, not re-checked            |

React's tagline is "The library for web and native user interfaces". <https://react.dev/>, u.

## Not verified

- What happens to a Web Lock that a frozen tab holds.
- Behaviour of Redux and Apollo Client across tabs.
