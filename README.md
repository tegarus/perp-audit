# bounty-audit

A Claude Code skill that runs one bug bounty pass end to end, and refuses to let a
candidate become a report without evidence.

Two tracks, because the evidence rules differ: **repository track** for Solidity and
perp DEX targets (Foundry fork PoC, invariant harness, liquidation and oracle classes),
**black-box track** for hosted web apps (Burp or Caido, two owned accounts, object-level
authz first).

Policy-first and evidence-gated. The skill reads the program policy before it touches the
target, writes the scope down, and works up a ladder from "the source looks wrong" to "a
test the triager can run". Nothing below rung 3 — a reproduced capture, or a failing-to-
passing test — is written up.

## Install

`bounty-audit` is original to this repo and MIT. Install it alone if that is all you want:

```bash
git clone https://github.com/tegarus/perp-audit
cp -r perp-audit/.claude/skills/bounty-audit ~/.claude/skills/
```

The rest of `.claude/skills/` is 25 vendored skills from
[Agentic-Bug-Hunter](https://github.com/awarexone/Agentic-Bug-Hunter), copied verbatim so
this repo runs the same setup as its author's working one. They are not a product here —
clone upstream if you want them maintained. See `ATTRIBUTION.md`.

## What the skill does

```
bounty-audit/
  SKILL.md                         the two tracks, evidence ladder, policy-first
  references/perp-bug-classes.md   oracle / funding / liquidation / PnL classes
  references/perp-invariants.md    economic invariants worth breaking
  references/webapp-bug-classes.md IDOR / BFLA / tenant confusion / SSRF
  references/severity-immunefi.md  severity for chain findings
  references/severity-webapp.md    severity for web findings
  templates/PoC.t.sol              fork PoC skeleton
  templates/report.md              contract report skeleton
  templates/webapp-report.md       web report skeleton
  scripts/fork.sh                  suite against a pinned fork block
  scripts/fuzz.sh                  invariant fuzzing
  notes/recon.md, notes/invariants.md
```

Repository track: recon → invariants derived from the code → threat model per entry point
→ hunt one class per pass → PoC that fails before the fix and asserts a financial effect →
dedupe → report.

Black-box track: walk the UI as a normal user → capture from request one → role map from a
second account → swap every identifier → secondary flows → content attacks → tooling last.

## The part that matters

- Policy read and scope written before the first request.
- Severity proposed by the agent, settled by the human.
- No transaction to mainnet; always a fork or anvil.
- No capture, no finding. Static-analyzer hits get reproduced by hand or dropped.
- "Can be manipulated" is not a finding until the attack is costed against the profit.

## Harness

```bash
foundryup
forge install foundry-rs/forge-std --no-commit
cp .env.example .env        # RPC_URL for the fork
./scripts/fork.sh <rpc> <block>
./scripts/fuzz.sh 512 64
```

`notes/<program>/` holds the policy-derived scope, feature map and role map. `docs/<program>/`
holds finished reports. Only structure is committed; captures, sessions and screenshots from
live programs stay local under `.tooling/`.

## Licence

MIT for this repo. Vendored skills keep their upstream MIT — carry `ATTRIBUTION.md` with them.
