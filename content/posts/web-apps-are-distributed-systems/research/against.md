# The case against the claim

All sources read 2026-12-22. "Mark" is relative to the claim "web applications are distributed systems".

We found no published essay that argues against the claim. The direct replies are forum comments. Do not describe the opposition as stronger than that.

## Objections, strongest first (our ranking)

| #   | Objection                                                                        | Does it hold?                                                                                                                                   |
| --- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | The server is the one authority. The client is a view, and a refresh repairs it. | Weak. It assumes one server with one consistent state. See `inside-the-page.md`. It holds only for each single fact, which often has one owner. |
| 2   | True, but it changes nothing that a developer does.                              | Holds unless the post shows a decision that changes.                                                                                            |
| 3   | Two tabs are concurrency, not distribution.                                      | Holds by definition, not in practice: Notion had to choose a leader among tabs.                                                                 |
| 4   | Frontend complexity is self-inflicted.                                           | Holds for some of it. Two requests can overlap in any design.                                                                                   |
| 5   | CAP has little practical use here.                                               | Holds for connected apps, less for offline ones.                                                                                                |

## Findings

### One authority makes it easy (against)

BinaryIgor, Lobsters comment, 20 April 2026. <https://lobste.rs/s/y5nowq/modern_frontend_complexity_essential>

> Ephemeral - user can always refresh the page, that's the worst case - clients with one server seems like a much easier case to manage.

"Relax", same thread and day: "the client is merely a view into the state on the remote system".

Johz replies in the same thread (supports): the browser has state while a request is in flight, and a user can start a second change before the first one ends. The reply also applies to htmx: "there is some real essential complexity here that HTMX chooses not to solve for you".

### The usual web app needs no such reasoning (against, then supports)

Davis Treybig, "All Applications are Becoming Distributed Systems", 4 October 2024. <https://davistreybig.substack.com/p/all-applications-are-becoming-distributed>

> Such an architecture requires essentially no reasoning about distributed systems

"Such an architecture" is a frontend that calls a stateless backend with a database. Treybig keeps the label for newer designs: local-first, live collaboration, work split between client and cloud. This is the strongest named opponent of the broad claim.

### The model the objection rests on (neutral)

Kleppmann, Wiggins, van Hardenberg, McGranaghan, "Local-first software", April 2019. <https://www.inkandswitch.com/essay/local-first/>

> if a client has a copy of the data, it is merely a cache that is subordinate to the server

### CAP (cuts both ways)

Marc Brooker, "Let's Consign CAP to the Cabinet of Curiosities", 25 July 2024. <https://brooker.co.za/blog/2024/07/25/cap-again.html>

> CAP is nearly irrelevant for almost all engineers building cloud-style distributed systems

Brooker adds that CAP matters most in "intermittently connected environments".

### Self-inflicted complexity (against)

- Alex Russell, "The Market for Lemons", February 2023. <https://infrequently.org/2023/02/the-market-for-lemons/>: "massive investment in controlling complexity is the only way to scale JS-driven frontends". Russell does not discuss distributed systems.
- htmx.org, "SPA Alternative", 29 October 2020. <https://htmx.org/essays/spa-alternative/>: "you don't get a lot of benefit for all that complexity in many cases".
- htmx.org, "When Should You Use Hypermedia?", 23 October 2022. <https://htmx.org/essays/when-to-use-hypermedia/>. Concedes that an app that "requires full functionality in an offline environment" is a poor fit.

### Hypermedia is also distributed (supports)

Roy Fielding, dissertation, chapter 5, 2000. <https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm>. The chapter defines REST as a style for "distributed hypermedia systems". Fielding also writes that "a cache can decrease reliability if stale data within the cache differs significantly" from the server's data.

## Not verified

- A source that says consensus theory does not carry over to browsers. An earlier note here inferred this from the single authority. Notion's design is evidence against it.
