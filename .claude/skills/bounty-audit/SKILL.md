---
name: bounty-audit
description: Use when the user asks to audit a bug bounty target, hunt a program, scope a submission, or turn a candidate into a reproducible report. Two tracks — repository track for Solidity and perp DEX code (Foundry fork PoC, invariant harness, oracle/funding/liquidation classes), black-box track for hosted web apps (Burp or Caido, two owned accounts, object-level authz first). Triggers on "audit this contract", "hunt this program", "is this a finding", "write the report", IDOR, BOLA, tenant confusion, liquidation, oracle price.
---

# Bounty Audit

## Pick the track first

- **Repository track** — Solidity, giant contracts, source available and often already deployed. Foundry + fork. Flow below under *Repository track*.
- **Black-box track** — hosted SaaS, no source. Browser + Burp/Caido + two self-owned accounts. Flow below under *Black-box track*.

A program can have both (e.g. a web app plus an API). Do them as separate sessions; the evidence rules are different.

## What this runs on

Neither track needs anything beyond what the agent already has, with one exception.

- **Repository track** needs [Foundry](https://book.getfoundry.sh/getting-started/installation)
  (`foundryup`) and an RPC URL in `RPC_URL`. Both are the user's setup, not something this
  skill installs. `scripts/fork.sh` and `scripts/fuzz.sh` call `forge` directly and read
  `RPC_URL` from the environment; neither fetches anything over the network by itself. Say so
  and stop if `forge` is missing rather than installing it silently.
- **Black-box track** needs a proxy (Burp or Caido) and two accounts the user owns. No
  tooling is bundled.

Foundry forks are read-only — no transaction is ever sent to mainnet, so no funded key is
needed to run a PoC.

## Evidence ladder

Weakest to strongest. Do not write a report below rung 3 unless the program accepts theoretical impact.

1. Source read that looks wrong
2. Reproduced by hand — the request that returns the wrong data, or the call that breaks the invariant
3. The effect shown on a second party — another account's object, or a funded position turned liquidatable
4. Rung 3 plus the state after — account B's object intact, the pool balance printed
5. A test the triager runs themselves — clipped raw request plus steps, or a Foundry test that fails before the fix

## Policy first

Before touching the target, read the program policy end to end and write four things to `notes/<program>/scope.md`: in-scope hosts, out-of-scope classes, testing rules (rate limits, allowed accounts, notification duty), and payout scale. Anything not in that file gets checked against the policy before it becomes a report.

## Repository track

1. **Recon** — contracts, external entry points, oracle reads, price sources, order → position → liquidation → settlement path. Write to `notes/recon.md` before reading any math.
2. **Invariants** — derive from the code, not from theory. Write in `notes/invariants.md`, implement the ones that matter in `test/invariant/`.
3. **Threat model** — per entry point: who calls, which value moves, what state causes a loss.
4. **Hunt** — work `references/perp-bug-classes.md` in order, one class per pass.
5. **Validate** — PoC from `templates/PoC.t.sol`. Fails before fix, asserts a financial effect.
6. **Dedupe** — known issues, public reports, fix commits.
7. **Report** — `templates/report.md`, severity from `references/severity-immunefi.md`.

### Repository PoC rules

- Fork at a specific block, record it in the `@dev` comment.
- Assert at least one of: `poolBalance` drops, attacker profit > 0, invariant breaks, healthy position becomes liquidatable.
- Don't reach for `vm.store` unless the state can't be reached normally, and say why when you do.
- Over ~150 lines, split into helpers.

## Black-box track

1. **Recon the UI as a normal user** — register, then walk every primary feature. Record it in `notes/<program>/features.md` before probing anything. A feature you never opened is a feature you can't test.
2. **Capture everything** — Burp or Caido running with the browser proxied from request one. A finding with no captured request is a guess.
3. **Role map** — invite a second self-owned account, set each available role, record the permission delta in `notes/<program>/roles.md`. The endpoints where one role is blocked are the ones worth testing with the other role's token.
4. **Object-level authz** — swap every identifier (numeric id, uuid, slug, email, tenant) for the other account's and replay. Compare 200 vs 403 and, on 200, diff the body.
5. **Secondary flows** — import, export, invites, revocation, deletion, seat changes. Checks are usually thinner here than on the happy path.
6. **Content attacks** — stored XSS in fields that admins or support later render, SSRF in URL/fetch fields, template injection in merge tags, CSV injection in exports.
7. **Then tooling** — feed the map to a scanner or an agent. Every hit still gets reproduced by hand before write-up.

### Black-box rules

- Two accounts you own. Never touch real user data unless the policy allows it.
- Read-only first: GET/POST that only writes to your own org.
- One bug per report. Chain only when the chain is what makes the impact.
- Impact sentence first. "A restricted team member can export the whole workspace contact list" beats three paragraphs of setup.

## Output for each finding

- Title, impact sentence, then location (`file:line` or `METHOD /path`)
- Root cause (one paragraph) or, black-box, the exact precondition chain
- Impact quantified — tokens for chain, records/accounts/roles for web
- Reproduction: PoC path and command, or the clipped raw request plus steps
- Proposed severity with reasoning
- Concrete mitigation

## Don't

- Claim a bug from a static analyzer or scanner without reproducing.
- Treat "can be manipulated" as a finding without costing the attack against the profit.
- Report something already in the known issues or the policy's out-of-scope list.
- Test against production data without checking the policy first.
- Write the final report before the reproduction is green.
