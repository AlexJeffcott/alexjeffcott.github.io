# Are backend developers expected to know this, and frontend developers not told?

All sources read 2026-12-22. "Mark" is relative to that statement. "u" means the page shows no date. Counts and quotes marked (agent) were not re-checked.

## Verdict: half true

| Part                                           | Result                                                           |
| ---------------------------------------------- | ---------------------------------------------------------------- |
| Backend developers are **expected** to know it | Holds for study and interview material, mostly above entry level |
| Backend developers **do** know it              | Not supported                                                    |
| Frontend developers are **not taught** it      | False. They are taught parts of it                               |
| Frontend developers are **not told its name**  | Holds in the pages we sampled                                    |

Strongest safe wording: backend material teaches these as one subject with a name. Frontend material teaches some of them one at a time, as framework advice.

## For

- Vocabulary (agent). In 21 frontend documentation pages (React, Next.js, Vue, Angular, TanStack Query, Redux), "distributed" appears 0 times and "idempotent" once. In 8 pages from AWS, Stripe, Google and Microsoft, they appear 99 and 62 times. The pages were chosen by topic. It is a sample, not a census.
- Learning paths (agent). The [backend roadmap](https://roadmap.sh/backend) lists the CAP theorem, failure modes, message brokers and circuit breakers. The [frontend roadmap](https://roadmap.sh/frontend) has no label for consistency, retries or race conditions. The backend one also has none for idempotency.
- Interviews. Backend system design covers "data replication, fault tolerance, message queues, consistency models". For frontend there is "more emphasis on what goes on in the client". [Tech Interview Handbook](https://www.techinterviewhandbook.org/system-design/), u.
- Vendors use the name. Stripe says that its API and "just one other server that's making requests to it comprise a distributed system". [Stripe](https://stripe.com/blog/idempotency), 22 February 2017.
- A book is the standard text. _Designing Data-Intensive Applications_ passed "100,000 copies sold". [Kleppmann](https://martin.kleppmann.com/2020/09/29/is-book-writing-worth-it.html), 29 September 2020. The source does not say who reads it.

## Against

- React teaches late replies: "there is no guarantee about which order the responses will arrive in". [react.dev](https://react.dev/learn/you-might-not-need-an-effect), u. It calls this a race condition.
- React also warns that an example "does not handle requests completing out of order". [react.dev](https://react.dev/reference/react/useTransition), u.
- Entry-level backend work is exempt: "Most entry-level software engineering roles will not have a system design interview". [Hello Interview](https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction), u.
- Backend code gets it wrong too. In 12 popular shop applications, researchers "find 22 critical ACIDRain attacks", which use races in database access. [Adrian Colyer's summary](https://blog.acolyer.org/2017/08/07/acidrain-concurrency-related-attacks-on-database-backed-web-applications/), 7 August 2017. We read the summary, not the paper.

## The clearest contrast

Two pages about sending a request again:

- Microsoft, to backend readers: "Consider whether the operation is idempotent." <https://learn.microsoft.com/en-us/azure/architecture/patterns/retry>
- React, to frontend readers: do not send the purchase from an Effect, send it from the click handler. <https://react.dev/learn/synchronizing-with-effects> (agent). The page does not mention what to do when the reply is lost.

## Interview material states the split

Read 2026-12-22 in a signed-in browser. The second page is paid: paraphrase it, do not quote it.

- [GreatFrontEnd playbook](https://www.greatfrontend.com/front-end-system-design-playbook/types-of-questions), u. It tells frontend candidates: "instead of talking about distributed systems, focus on how things work within the client". (for)
- [GreatFrontEnd chat app](https://www.greatfrontend.com/questions/system-design/chat-application-messenger), changelog 14 Sep 2026. Its design has an outbox, request IDs that make a retry safe, a server-assigned order and a stored position in the event stream. So frontend material does teach these answers for a hard app. (against) It assumes one active tab and leaves several tabs as a follow-up. (for)

## Not found

- A source that compares the two cultures directly.
- A survey of what either group knows.
- A fair comparison of job adverts or job ladders.
