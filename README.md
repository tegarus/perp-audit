# bounty-audit

Working repo for bug bounty programs: one skill, an evidence ladder, and the bookkeeping that keeps candidates from turning into guesses.

Built for two tracks — Solidity repositories (Foundry fork PoC) and hosted web apps (black-box). The skill picks the track; the first commit here covered the Solidity one, the second generalised it after a web program came in.

## What's here

```
.claude/skills/bounty-audit/
  SKILL.md                              both tracks, evidence ladder, policy-first
  references/webapp-bug-classes.md      IDOR / BFLA / tenant confusion / SSRF, ordered by payout
  references/perp-bug-classes.md        oracle / funding / liquidation / PnL classes
  references/perp-invariants.md         economic invariants worth breaking
  references/severity-immunefi.md       severity for chain findings
  references/severity-webapp.md         severity for web findings
  templates/PoC.t.sol                   fork PoC skeleton
  templates/report.md                   contract report skeleton
  templates/webapp-report.md            web report skeleton
  scripts/fork.sh, scripts/fuzz.sh      Solidity only
notes/<program>/                        policy-derived scope, feature map, role map
docs/<program>/                         finished reports
test/poc/, test/invariant/              Solidity harness
```

## Ground rules

- Read the policy before the target. Write the scope down.
- Evidence rung 3 minimum for a report: captured exploit plus a second account showing the impact.
- Two accounts you own. Never touch other people's data unless the policy allows it.

## Solidity setup

```bash
foundryup
forge install foundry-rs/forge-std --no-commit
cp .env.example .env
```

## Scope

Anything with a paying program and testable surface. Web apps and protocols both fit; the tracks are documented separately because the evidence rules differ.
