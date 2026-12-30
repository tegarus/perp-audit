# perp-audit

Working repo for perpetual DEX audits: one skill, Foundry harness, and the bookkeeping that keeps findings from turning into guesses.

## What's here

```
.claude/skills/perp-audit/
  SKILL.md                            the audit flow (recon → invariants → hunt → validate → dedupe → report)
  references/bug-classes.md           ordered list of perp bug classes
  references/perp-invariants.md       solvency / funding / liquidation / share invariants to break
  references/severity-immunefi.md     severity mapping, from demonstrated impact only
  templates/PoC.t.sol                 fork PoC skeleton
  templates/report.md                 report skeleton
  scripts/fork.sh, scripts/fuzz.sh    forked run, invariant fuzz
notes/                                recon, invariants, hunt log — written before the code is read
test/poc/                             one PoC per finding
test/invariant/                       invariant handlers
docs/                                 finished reports
```

## Setup

```bash
curl -L https://foundry.paradigm.xyz | bash
foundryup
forge install foundry-rs/forge-std --no-commit
cp .env.example .env          # RPC_URL
```

Then, per target:

```bash
git clone <target> src/<target> && cd src/<target> && git log -1 --format=%H
```

Record that hash in `notes/recon.md` and fork at a block near the tip. Nothing runs against mainnet directly.

## Ground rules

- No top-level `forge test` touches a live chain; every test that needs state forks.
- A candidate only moves to `docs/` after its PoC is green.
- Model proposes severity, human signs off.

## Scope

Perp-shaped protocols only: oracle-priced, orderbook, vAMM, cross-margin. Anything without a perp engine belongs in a different repo.
