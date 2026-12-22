# Structure of the new post

**Under revision, 2026-12-22.** The post opens with four abstract diagrams and asks which one is the backend. The first (chat application) and the fourth (backend service on an event bus) are the same drawing. The post then shows two forms of the chat application: the version we build first, with four numbered failures, and the reviewed version, the same drawing as diagram 1, with four numbered answers (local database, inbox, entry ID, outbox and worker). There is no lock, no line between the nodes and no Lamport clock. The event bus stays generic: no employer's systems are named. The proposed outline is the section list in `../en-GB.html`. The table below is the earlier outline.

Chosen by AJT on 2026-12-22. The reader is any programmer. The post starts from the claim and the reader, not from the older post or the talk.

**Claim.** One ordinary browser page is already a distributed system. Backend developers are taught these problems as a subject with a name; frontend developers meet them as unrelated bugs.

| #   | Section                       | Reader's question        | Point                                                                | Evidence                                       | Why here                                        |
| --- | ----------------------------- | ------------------------ | -------------------------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------- |
| 1   | You already have this open    | What is the problem?     | Two tabs of one app, side by side, disagree                          | Split view, many tabs of one site              | The reader can see it, with no terms            |
| 2   | Count what is in the page     | Is that not a rare case? | Your code, several APIs, vendor scripts, an embedded app, other tabs | Web Almanac, Shopify                           | Shows that the parts are ordinary               |
| 3   | Each part can fail the others | So what?                 | Late, missing, changed or out of step: one real case each            | Pitch, Notion, Twenty                          | Real damage before any theory                   |
| 4   | This has a name               | What is this?            | Separate processes that exchange messages                            | Lamport 1978, then his 1987 remark             | The reader has now seen what the name describes |
| 5   | The obvious fix is not enough | Can I not add a lock?    | A lock helps, then fails. Known methods work                         | Supabase, token race demo                      | The name leads to known answers                 |
| 6   | Why did nobody tell me?       | Why is this new to me?   | Same problems, two ways of teaching them                             | Microsoft and React on sending a request again | Only makes sense after 4 and 5                  |
| 7   | What to ask of your own page  | What do I do now?        | Who else holds this? What if no reply comes? What if it changed?     | The cases above                                | Something to use, then stop                     |

## Limits to keep

- Section 2: one example page, five parts. It must not become a long list.
- Section 4: two tabs alone fail the strict definitions, which need more than one computer. Do not rest the claim on tabs.
- Section 5: Supabase's hang came from its own use of the lock. Auth0 still uses a lock.
- Section 6: say "are expected to know" or "are taught". Do not say that backend developers do know. React teaches race conditions.

## Ready for the draft

- Sources for request IDs and version checks: `known-fixes.md`.
- The token race demo has three choices: no protection, a lock in the browser, and a server that accepts a repeat.
