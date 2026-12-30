---
name: perp-audit
description: Structured audit pass over a perpetual DEX or perp protocol (GMX-style, oracle-priced, orderbook, vAMM, cross-margin) for bug bounty work. Use when reviewing a perp repo, hunting funding / liquidation / oracle / PnL bugs, writing invariant tests, or turning a candidate into an executable PoC and a severity write-up.
---

# Perp DEX Audit

## Flow (do not skip steps)

1. **Recon** — list contracts, external entry points, oracle reads, price sources, and the order → position → liquidation → settlement path. Write the map to `notes/recon.md` before reading any math.
2. **Invariants** — derive economic invariants from the code, not from theory. Write them in `notes/invariants.md`, then implement the ones that matter in `test/invariant/`.
3. **Threat model** — for every entry point: who can call it, which value moves, what condition causes a loss.
4. **Hunt** — work through `references/bug-classes.md` in order. One class per pass, so candidates don't get mixed together.
5. **Validate** — PoC from `templates/PoC.t.sol`. The test must fail on the pre-fix code and assert a financial effect.
6. **Dedupe** — check known issues, public reports, and the fix commits before claiming anything.
7. **Report** — `templates/report.md`, severity from `references/severity-immunefi.md`.

## Attack priority

1. Oracle: source, staleness, deviation bounds, TWAP window, mark vs index
2. Funding: sign, accumulation, cap, direction of payment
3. Liquidation: liquidation price, bonus, partial liquidation, healthy positions made liquidatable
4. PnL / accounting: profit cap, double-counted fees, socialized losses
5. Insurance fund / LP shares: share inflation, donation, ADL
6. Order execution: slippage bypass, price impact, keeper front-running
7. OI / skew limits: exposure bypass
8. Cross-margin / collateral: stale price, correlation, isolation leaks

## PoC rules

- Fork mainnet at a specific block and record the block number in a comment.
- Assert at least one of: `poolBalance` drops, attacker profit > 0, invariant breaks, a healthy position becomes liquidatable.
- Don't reach for `vm.store` unless the state can't be reached normally — and say why when you do.
- PoCs over ~150 lines get split into helpers.

## Output for each finding

- Title, location (`file:line`), root cause in one paragraph
- Impact quantified in token amounts
- PoC path and the command that runs it
- Proposed severity with reasoning
- Concrete mitigation

## Don't

- Claim a bug from a static analyzer without a PoC.
- Treat "can be manipulated" as a finding without costing the attack against the profit.
- Report something already in the known issues.
- Write the final report before the PoC is green.
