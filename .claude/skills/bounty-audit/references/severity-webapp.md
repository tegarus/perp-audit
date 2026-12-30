# Severity mapping — web programs

Rung on demonstrated attacker capability, not on class name. Program scales vary; check the program's own table first and use this only where it is silent.

## Critical

- Read or write across all tenants without a privileged account
- Auth bypass into any account
- Stored XSS that fires for an admin on a page every admin visits
- RCE, or SSRF into the cloud metadata credential endpoint
- Full API key extraction for another tenant

## High

- Read or write another tenant's data with two ordinary accounts (IDOR/BOLA across the boundary)
- Privilege escalation from a restricted role to admin inside the same tenant
- A session that survives revocation, or a token that keeps working after removal
- Blind SSRF with confirmed outbound reachability
- Mass PII exposure through an unauthenticated or under-protected endpoint

## Medium

- Same-tenant IDOR only
- Limited stored XSS (one viewer, or a field only the owner renders)
- Self-XSS with a real victim path
- CSRF on a state-changing action
- Seat / trial / coupon abuse with a bounded loss
- Open redirect that sits in an OAuth flow

## Low / Info

- Reflected XSS needing a click, no session impact
- Missing security headers with no exploitable consequence
- Version or stack fingerprinting
- Rate limit missing on a non-sensitive endpoint

## Discounts

- Needs a privileged role to trigger
- Needs a specific app state (empty workspace, paid plan, feature flag)
- Bounded impact — one record, one seat, one credit
- Policy lists the mechanism as out of scope, even if the wording is close

## Notes

- The triager decides. Propose a level with reasoning; don't grade in the title unless the program asks.
- A finding with no captured request and no second-account delta is not High.
- "Attacker can manipulate X" alone is Medium. "Attacker reads N records of another tenant in one request" is the version that holds.
- Reward scale caps matter: a program paying €100–1000 rarely has a Critical tier, so a clean High is the ceiling worth chasing.
