# Bounty Audit Workspace

## Context

Working space for bug bounty programs. Two tracks: repository / Solidity (Foundry, fork PoC) and hosted web app (black-box, capture + two accounts).

**The current target is a web app, so the Solidity side is dormant.** The harness stays because the next target may be a protocol again.

## Hard rules

- **Policy first.** Read the program's policy end to end and write the scope to `notes/<program>/scope.md` before touching the target. Anything not in that file gets checked against the policy.
- Never send a transaction to mainnet. Always `--fork-url` or anvil.
- Every claim needs evidence: a captured request with a second-account delta for web, a failing-then-passing Foundry test for Solidity. No capture, no finding.
- Only test on accounts you own.
- Severity is the human's decision. The model proposes, the human settles.

## Working style

- One program per session, one bug class per pass.
- Map the features and roles before probing. The endpoints where a role is blocked are the ones worth testing.
- Impact sentence first in every write-up.
- Recon and role maps are written during the pass, not after it.

## Layout

```
notes/<program>/    scope, feature map, role map, hunt log
docs/<program>/     finished reports, one per finding
test/poc/           Solidity PoCs (repository track only)
test/invariant/     Solidity invariant tests (repository track only)
.claude/skills/bounty-audit/   the skill this workspace runs on
.tooling/           captures, sessions, screenshots — local only, gitignored
```

## Per-program setup

1. `notes/<program>/scope.md` from the policy — in-scope hosts, out-of-scope classes, testing rules, payout scale.
2. Two self-owned accounts, one restricted role.
3. Proxy (Burp or Caido) on and browser pointed at it before the first request.
4. Then `features.md`, then `roles.md`, then hunt.

## Publishing

This repo is public. Captures stay local under `.tooling/` (gitignored); only notes, reports and the harness are committed. An active program without an NDA dips ok, but for NDA work use a separate private repo — a public note on a live finding lets someone else submit first.

`.claude/skills/` is mostly vendored from upstream, with `bounty-audit` the only original
skill. If a vendored skill is edited it stops matching `ATTRIBUTION.md` and the diff has to
be recorded there.
