# Web app bug classes

Black-box ordering. Broken access control pays most often and takes the least setup, so it goes first. One class per pass.

## 1. Object-level authorization (IDOR / BOLA)

- Numeric id, uuid, slug, or email swapped for the second account's on every `GET`/`PUT`/`DELETE`
- Nested resources: `/org/{id}/contact/{id}` where only the outer id is checked
- Bulk endpoints (`/bulk`, `/export`, `?ids=`) that accept ids from another tenant
- Exports, webhooks, and API keys reachable with the wrong workspace scope
- Second (non-default) workspace on the same account treated as a different tenant or not

**Tell:** 200 with the other account's data, or 403 that disappears when only the outer id is correct.

## 2. Function-level authorization (BFLA)

- Admin-only route called with a member token
- Role check on the UI only, route unprotected
- `PATCH`/`DELETE` allowed where `GET` is blocked for the role
- Invite, revoke, seat, billing, and SSO routes reachable by a restricted role
- Method override (`_method=DELETE`), or an older API version of the route with no check

## 3. Authentication and session

- Token accepted after role downgrade, removal from the org, or password change
- Refresh token reusable after logout
- Preview or staging host accepting production JWTs
- Password reset token reuse, or reset link bound to no user
- OAuth `state` unchecked — account linking at the wrong user

## 4. Tenant confusion

- `X-Org-Id`, `X-Tenant`, `orgId` body fields trusted over the session
- Invitation accepted joining the wrong workspace
- Subdomain or custom-domain routing used for tenancy
- Search and reporting endpoints that ignore the tenant filter
- Support/impersonation view that keeps the operator's permissions

## 5. Content injection

- Stored XSS in fields rendered to admins, support, or in exports
- HTML in template or merge-tag preview
- CSV/formula injection in a downloadable export
- Markdown or SVG upload rendered unsanitised
- `javascript:` in URL-typed fields

## 6. SSRF

- Webhook URL, import-from-URL, image fetch, custom domain verify
- Redirect chain to `169.254.169.254`
- Blind via out-of-band DNS; round-trip timing as the fallback signal

## 7. Injection and deserialization

- SQLi in filter, sort, and date-range params
- NoSQL operator injection in JSON bodies
- Template injection inside merge tags
- Path traversal in file download or import names
- Mass assignment: extra fields in the body that stick

## 8. Business logic

- Seat and plan limit bypass (invite over the cap, downgrade with seats in use)
- Trial or coupon reused, or a limit reset by deleting and recreating
- Race: double-spend of a credit, two parallel invites for one seat
- State machine skipped (publish before approve, send before verify)
- Refund or credit duplicated through replay

## 9. Secrets and data exposure

- API key or token in a URL, log, or error body
- Verbose stack traces, debug headers, `.git` or `.env` reachable
- Another tenant's data in a cache or CDN response
- `OPTIONS`/`TRACE` leaking route inventory
- PII in a response the UI never shows

## Triage filter

Before capturing a PoC, answer per candidate:

1. Which role and which account triggers it?
2. What does the second account receive? (records, tokens, state change)
3. Is it reproducible after a fresh session?
4. Is it in the policy's out-of-scope list?

Any "don't know" means still a hypothesis.
