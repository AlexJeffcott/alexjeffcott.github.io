# The known fixes, from primary sources

All sources read 2026-12-22. Every finding is neutral to the claim.

## No reply came: send it again with an ID

The rule is that a request sent twice must have the effect of one request. The term is idempotent.

- RFC 9110, HTTP Semantics, June 2022, section 9.2.2. <https://www.rfc-editor.org/rfc/rfc9110.txt>. A method is idempotent "if the intended effect on the server of multiple identical requests with that method is the same as the effect for a single such request". PUT and DELETE are. POST is not.
- Stripe API reference, undated. <https://docs.stripe.com/api/idempotent_requests.md>. The client sends an `Idempotency-Key` header, for retries "without accidentally performing the same operation twice".
- IETF draft 09, 21 November 2026. <https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/>. The header makes "non-idempotent HTTP methods such as POST or PATCH fault-tolerant". It is a draft, not a standard.

## My copy may be old: send its version

- RFC 9110, sections 8.8 and 13.1.1. Same address. The server gives each version a tag (`ETag`). The client sends the tag back in `If-Match`, and the server refuses the change if the tag is old. The RFC names the failure that this prevents: the "lost update" problem.

## The token case

A server that accepts a repeated refresh token for a short time uses the first fix: the token is the ID. See Supabase in `real-failures.md`. The cost is that a stolen token also works during that time.

The third mode of the token race demo shows this, with a limit of 10 seconds, the Supabase default.
