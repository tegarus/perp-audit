# Perp Audit Workspace

## Context

This repo is a working space for perp DEX bug bounty (Immunefi / Cantina / Code4rena). The only result that counts is a critical or high finding backed by an executable PoC.

## Hard rules

- Never send a transaction to mainnet. Always `--fork-url` or anvil.
- Every claim needs a Foundry PoC that fails before the fix and passes after.
- Without a trace, a `cast` call, or a log line, the claim is a hypothesis, not a finding.
- Check `KNOWN_ISSUES.md` and the public reports first.
- Severity is the human's decision. The model proposes, the human settles.

## Commands

| What | Command |
| --- | --- |
| Build | `forge build` |
| Test | `forge test -vvv` |
| Forked run | `./scripts/fork.sh <RPC> <BLOCK>` (copied from `.claude/skills/perp-audit/scripts/`) |
| Invariant fuzz | `forge test --match-path 'test/invariant/*' --invariant` |

## Conventions

- PoC at `test/poc/<BugClass>_<id>.t.sol`
- Test name: `test_exploit_<short>`
- Every PoC asserts at least one of: pool balance drops, attacker profit > 0, invariant break, healthy position becomes liquidatable
- Reports follow `.claude/skills/perp-audit/templates/report.md`

## Working style

- Recon and the invariant map come before any detailed logic read. Write them to `notes/`.
- One bug class per session.
- When a candidate appears, write its invariant first, then go find the way to break it.

## Layout

```
notes/          recon map, invariant list, hunt log
src/            target sources (vendored or symlinked per target)
test/poc/       one file per finding
test/invariant/ handlers and invariant tests
docs/           finished reports, one per finding
.claude/skills/perp-audit/   the skill this workspace runs on
```

## Per-target setup

Keep one checkout per target, don't reuse `src/` across targets.

1. Clone the target into `src/<target>/` at the reviewed commit and record the commit hash in `notes/recon.md`.
2. Point `foundry.toml` `src` at it, or symlink the files in.
3. Fork at a recent block, pin it in the PoC comment.
4. `RPC_URL` goes in `.env` — never commit it.
