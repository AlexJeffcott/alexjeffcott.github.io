# Who has said this already?

All sources read 2026-12-22. "Mark" is relative to the claim "web applications are distributed systems". "u" means the page shows no date.

## Verdict

The bare claim is not new. Our live post is close to a post published 24 days before it (Romanowski, below).

| Source                                                                                                                                                                                               | Date        | Sense of the claim                                    | Leaves out                               | Mark     |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------- | ---------------------------------------- | -------- |
| [Nikita Prokopov (tonsky), The Web After Tomorrow](https://tonsky.me/blog/the-web-after-tomorrow/)                                                                                                   | 2015        | The browser is a peer of the database                 | How the peers stay correct               | supports |
| [Harry Roberts, The Fallacies of Distributed Computing (Applied to Front-End Performance)](https://csswizardry.com/2017/11/the-fallacies-of-distributed-computing-applied-to-front-end-performance/) | 21 Nov 2017 | File delivery crosses a network                       | State                                    | supports |
| [Browsertech Digest, "Apps are distributed systems now"](https://buttondown.com/browsertech/archive/determinism-is-webassemblys-hidden-superpower/)                                                  | 23 Jan 2023 | Frontends act as nodes                                | Ordinary form-and-list apps              | supports |
| [Ja Aljabr, Your Web Dev Is Actually a Distributed Systems Wizard](https://dev.to/jasuperior/your-web-dev-is-actually-a-distributed-systems-wizard-and-they-dont-even-know-it-2p43)                  | 23 Oct 2024 | CAP, as comedy                                        | Mechanisms                               | supports |
| [Bhargab Kalita, Your Frontend Isn't Just UI](https://dev.to/bhargab/your-frontend-isnt-just-ui-its-a-distributed-service-jg9)                                                                       | 19 Apr 2026 | Delivery through CDN and edge                         | Client state                             | supports |
| [Shen Li, The Hidden Contract in Every API Call](https://shenli.dev/2026/03/26/hidden-contract-in-every-api-call.html) (name taken from the domain)                                                  | 26 Mar 2026 | Delay means that client state and server state differ | Late replies, lost replies, old code     | supports |
| [Lukasz Kups, Why Frontend Architecture Matters More Than Ever](https://lukaszkups.net/notes/why-frontend-architecture-matters-more-than-ever/)                                                      | 20 Sep 2026 | Order, stale copies, page lifecycle, old code         | Fixes; what the single authority removes | supports |
| [Mikołaj Romanowski, Your website is a distributed system](https://dev.to/mikolaj6r/your-website-is-a-distributed-system-and-your-theme-switcher-proves-it-1ga8)                                     | 28 Nov 2026 | Every tab is a replica                                | Order, retries, unknown outcomes         | supports |

### The closest one

Romanowski opens with a stale tab, says "Every tab is a replica", then covers logout, drafts, version skew, the `storage` event, `BroadcastChannel`, Web Locks and four questions to ask.

> That's a distributed system: many replicas of the same state, no automatic propagation, and any of them can be stale.

## How the eight posts argue

All eight read in full on 2026-12-22.

| Method                                | Posts                                                                       |
| ------------------------------------- | --------------------------------------------------------------------------- |
| A definition, then "web apps meet it" | Li (delay), Romanowski (replicas)                                           |
| A bug or scenario, then the name      | Romanowski (theme), Li (a television), Kups (a late reply), Aljabr (a cart) |
| A known list applied to the frontend  | Roberts (fallacies), Aljabr (CAP, as comedy)                                |
| "Apps have changed"                   | Browsertech, Kups, Prokopov                                                 |
| The delivery path has many machines   | Kalita                                                                      |

None cites a documented incident. None answers the objection that one server has the final word.

### Backend culture

Do they say that backend developers are expected to know these problems and their solutions? Three come near it, in one or two sentences each. None develops it.

- Li, on APIs that do not check what the client believed: "You would not do this in a distributed backend system." Li also writes: "We spend lots of time designing for distributed state on the backend, but we often forget that the client, and the human is part of that system too."
- Browsertech: "frontend engineers haven't fully realized how relevant some old ideas from distributed systems engineering now are to their work". It also says that database engineers, not application engineers, handled the complexity.
- Aljabr contrasts "distributed systems engineers" with web developers, as a joke about status.

Our talk makes this argument at length (slides 2, 3 and "Why This Hasn't Been Solved"). It gives examples and no evidence.

### Overlap with our claim

Li already recommends a version check and idempotency keys, with the server validating the request. Kups already lists late replies, frozen pages and old code, and calls the server's state authoritative. The four problems and their fixes are therefore not new one by one. Not found in the eight: that the single authority makes this the easy kind, and that the list is short for that reason.

## Neighbours that make a different claim

- Dan Abramov, "React for Two Computers", 9 April 2025. <https://overreacted.io/react-for-two-computers/>. One program split over two machines. Not read in full. (neutral)
- Martin Kleppmann, "Turning the database inside-out", 4 March 2015. <https://martin.kleppmann.com/2015/03/04/turning-the-database-inside-out.html>. Push changes from the log to the screen. (neutral)
- TanStack Query overview, u. <https://tanstack.com/query/latest/docs/framework/react/overview>. Server state "can be changed by other people without your knowledge". (neutral)
- Evan Wallace, Figma, 16 October 2019. <https://www.figma.com/blog/how-figmas-multiplayer-technology-works/>. The design is "inspired by something called CRDTs", with a server as the authority. (neutral)
- Zero, u. <https://zero.rocicorp.dev/docs/when-to-use>. "It's a client-server system with an authoritative server." (neutral)
- Sam Willis, Electric, 9 April 2025. <https://electric-sql.com/blog/2025/04/09/building-ai-apps-on-sync>. "message delivery is a distributed systems rabbit hole". (supports)
- Tom MacWright, "The web is already multiplayer", 6 February 2025. <https://macwright.com/2025/02/06/the-web-is-already-multiplayer>. Old tabs use "versions of your frontend application that you released months ago". (supports)

## Angles (our inference, from a limited search)

| Used already                                                 | Not found                                                       |
| ------------------------------------------------------------ | --------------------------------------------------------------- |
| "Your frontend is a distributed system and you did not know" | A test of the claim: where it helps and where it misleads       |
| Every tab is a replica; stale tab; logout                    | What the single authority makes unnecessary, and what it leaves |
| The eight fallacies mapped to the frontend                   | Which known results carry over to a browser, and which do not   |
| The browser is a peer, so use a sync engine or CRDTs         | Why a fix in the browser is often not enough                    |
| Server state is a cache                                      | A client that you cannot stop, upgrade or trust                 |
