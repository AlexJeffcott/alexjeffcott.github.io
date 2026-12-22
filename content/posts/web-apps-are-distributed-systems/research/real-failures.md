# Documented failures

All sources read 2026-12-22. "Mark" is relative to the claim "web applications are distributed systems". "u" means the page shows no date.

## Strength of evidence

| Failure                            | Evidence                                   | Where the final fix went   |
| ---------------------------------- | ------------------------------------------ | -------------------------- |
| Refresh token used twice           | Strong: a standard, 3 vendors, 4 libraries | Mostly the server          |
| Client retries overload the server | Strong: 2 postmortems                      | Both                       |
| Old code after a deploy            | Good                                       | Both                       |
| Late reply undoes newer state      | 2 good cases, both cookies                 | Server in the case we read |
| Account changed in another tab     | Good, but the best case is a small project | Client                     |
| Last save wins                     | Good, mostly user reports                  | None, or server            |
| Third party stops the page         | Weak for the browser itself                | Client default values      |
| Double submit                      | Weak: no real incident found               | Server (idempotency key)   |

## The Supabase case

The best single story found. It has the bug, the obvious fix, the failure of the obvious fix, and a better one.

1. **The race.** <https://github.com/supabase/auth-js/issues/213>, 20 January 2022. "both tabs will attempt to refresh using the same token at the same time". The second request fails and the user can be signed out. (supports)
2. **The server becomes tolerant.** <https://supabase.com/docs/guides/auth/sessions>, u. A token "can be used more than once within a defined reuse interval", 10 seconds by default. (neutral)
3. **The browser lock hangs.** <https://github.com/supabase/supabase-js/issues/2013>, opened 10 January 2026. Sign-in never returned. On 19 February a contributor shipped a release that took the lock by force after 5 seconds. (against the lock as a complete fix)
4. **The lock goes.** Same issue, 26 May 2026: "We decided to go lockless to remove the issues that our users kept facing with the lock approach."
5. **What replaced it.** [Migration note, auth-js 2.118.0](https://cdn.jsdelivr.net/npm/@supabase/auth-js@2.118.0/migrations/lockless-coordination.md). The client reads storage before and after the request, and discards its result if storage changed. The server resolves the race between tabs. This is optimistic concurrency control (name added by us).

Limits of this case:

- The hang came from this library's use of the lock. It does not prove that locks in a browser are wrong. The Auth0 SDK still uses one (see `platform.md`).
- The root cause analysis in the issue is a user's, and is not confirmed by a maintainer.
- Later fixes to the lockless code exist (for example pull requests 2759 and 2808), so it was not finished at once.

The live post recommends exactly the kind of lock that Supabase removed, and does not mention a fix on the server.

## Refresh tokens elsewhere

- RFC 9700, January 2025. <https://www.rfc-editor.org/rfc/rfc9700.txt>. The server "cannot determine which party submitted the invalid refresh token, but it will revoke the active refresh token". An honest race looks the same as a theft. (supports)
- Auth0, u. <https://auth0.com/docs/secure/tokens/refresh-tokens/refresh-token-rotation.md>. After reuse, "all subsequent requests will be denied until the user re-authenticates". (supports)
- Okta, u. <https://developer.okta.com/docs/guides/refresh-tokens/main/>. Grace period of 30 seconds by default. Reported by the research agent; quote not re-checked. (neutral)
- NextAuth, 26 May 2021. <https://github.com/nextauthjs/next-auth/issues/2071>. One request succeeds and "all the other calls that were made will get a 400". (supports)
- Auth.js, u. <https://authjs.dev/guides/refresh-token-rotation>. Still documents the race. (supports)
- Okta SDK, 3 May 2021. <https://github.com/okta/okta-auth-js/issues/717>. Several tabs. (supports)
- Auth0 SPA SDK, 21 June 2021. <https://github.com/auth0/auth0-spa-js/issues/755>. In Safari 14.1, "token in the 2nd tab remains the same as if no refreshing happened". (supports)

No report found of the race between a page and an iframe, which is the version in our demo. The reports are about tabs and parallel requests.

## Late replies

- Twenty CRM, 20 October 2026, closed. <https://github.com/twentyhq/twenty/issues/28389>. A request "sent with the old cookie before response 1 arrived" made the server clear the new cookie. The user was signed out. (supports)
- NextAuth, 24 May 2022. <https://github.com/nextauthjs/next-auth/issues/4612>. A session check in another tab undoes a sign-out: "sometimes the user was not getting logged out". (supports)

## Account changed in another tab

- octos-web, 10 September 2026, closed. <https://github.com/octos-org/octos-web/issues/338>. The tab shows account A and sends requests as B. Small project. (supports)
- GitHub shows a banner for this: "You switched accounts on another tab or window." Reported by the research agent; not re-checked.

## Last save wins

- n8n, 7 November 2024. <https://github.com/n8n-io/n8n/issues/11638>. "the last person to save gets their changes". The maintainer calls it expected. (supports; a missing server feature)

## Old code after a deploy

- Vite, 24 January 2023. <https://github.com/vitejs/vite/issues/11804>. Errors "if we deploy while they have an active session". (supports)
- Vercel, u. <https://vercel.com/docs/skew-protection>. Names the problem version skew. (supports)

## Retries that overload the server

- Cloudflare, 13 September 2025. <https://blog.cloudflare.com/deep-dive-into-cloudflares-sept-12-dashboard-and-api-outage/>. A React `useEffect` bug in the dashboard repeated API calls and helped take down the API that authorises requests. On restart, every "dashboard began to re-authenticate with the API". (supports)
- Convex, 3 June 2025. <https://news.convex.dev/how-convex-took-down-t3-chat-june-1-2025-postmortem/>. The trigger was on the server. The client then reset its retry delay on each connection, but connecting "does not mean the server is healthy and ready to serve traffic". (supports)

## Third parties

- Makeswift, 2 March 2026. <https://www.makeswift.com/incidents/2026-03-02>. The editor "would stall waiting for it rather than proceeding with defaults" when a feature flag provider was slow. Customer pages were not affected. (neutral)
