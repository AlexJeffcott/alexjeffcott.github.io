# Research for the distributed systems post

Reference notes. Never published on the site. Collected 2026-12-22.

| File                                     | Question                                                                        |
| ---------------------------------------- | ------------------------------------------------------------------------------- |
| [definitions.md](definitions.md)         | Does a web app meet the definitions?                                            |
| [against.md](against.md)                 | What is the best case against the claim?                                        |
| [prior-art.md](prior-art.md)             | Who has said this already?                                                      |
| [real-failures.md](real-failures.md)     | Which failures are documented?                                                  |
| [platform.md](platform.md)               | What do browsers and libraries give?                                            |
| [inside-the-page.md](inside-the-page.md) | What runs in one page, or answers to it?                                        |
| [culture.md](culture.md)                 | Are backend developers expected to know this, and frontend developers not told? |
| [known-fixes.md](known-fixes.md)         | What do the standards say about repeats and old copies?                         |
| [writing.md](writing.md)                 | How do good explanatory posts order their material?                             |
| [structure.md](structure.md)             | What is the claim, and in what order does the post argue it?                    |

Method: seven research agents searched and quoted. A script then found 107 of 107 checked quotes on their source pages. We read the main cases in context (Supabase, Notion, Pitch, Twenty, Cloudflare, Convex); for most other sources we checked only the quote. Entries marked "not re-checked" come from an agent only.

## Main findings

1. **The claim is true and not new.** A page and its server meet nearly every definition. At least eight posts say it already.
2. **"One server decides" is naive.** Ordinary apps have several services, each with its own data. Each fact often has one owner, but the page can be the only place where the answers meet.
3. **Some problems stay.** A copy goes out of date. A request with no reply may or may not have worked. Replies arrive in another order. A client can stop, sleep or run old code.
4. **The durable fix is often on the server.** The Supabase, Twenty and token grace period cases all show this. A lock in one browser cannot reach another device.
5. **One page holds more than your code.** It also holds vendor scripts, embedded apps and other tabs of itself. Notion needed one tab to act as leader for the others.
6. **Two tabs fail the strict definitions, and still have the same problems.** Most definitions need more than one computer.
7. **The culture claim is half true.** Backend material teaches this as one named subject. Frontend material teaches parts of it without the name.

## Claims in the live post and the talk

| Claim                                                                                | Result                                                                              |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| Lamport quote, 1987                                                                  | Correct wording and date. A dry remark in an email, not a definition                |
| React tagline                                                                        | Correct                                                                             |
| TanStack tab plugin is experimental                                                  | Correct                                                                             |
| Two tabs are a distributed system                                                    | Fails most definitions                                                              |
| The mapping from cluster to browser is exact (talk)                                  | Too strong. Tabs share one machine and one browser                                  |
| A lock fixes the token race                                                          | Incomplete. Supabase removed its lock and moved the fix to the server               |
| Page and iframe race for a token                                                     | Possible, as the demo shows. No public report found                                 |
| An outbox in IndexedDB does the job of a durable queue                               | Incomplete. No Background Sync in Firefox or Safari, and Safari can delete the data |
| A flag service failure leaves a blank page                                           | A stall is documented. A blank page is not                                          |
| The frontend world does not see these as distributed problems (talk, our paraphrase) | Fails. See `prior-art.md`                                                           |

## Open questions

- How often do these failures occur in real apps? No data found.
- What happens to a Web Lock that a frozen tab holds?
