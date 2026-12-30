# Severity mapping (Immunefi)

Mirrors the perp-relevant rows of Immunefi's blockchain severity classification. Use it after the PoC is green, not before — the mapping is applied to demonstrated impact, not to a class name.

## Critical

- Direct loss of protocol or user funds above the program's critical threshold
- Theft of collateral or LP deposits without a special role
- Permanent freeze of funds (permissionless griefing that cannot be recovered)
- Oracle path that lets an attacker set the price arbitrarily cheaply

## High

- Theft of funds below the critical threshold
- Temporary freeze recoverable after a config change or upgrade
- Liquidation / ADL of healthy positions at scale
- Economic drain that needs a large but reachable capital outlay
- Permanent DoS of open / close / liquidate

## Medium

- Limited, recoverable DoS
- Loss of yield or fees without touching principal
- Governance / role actions that need a trusted actor to be negligent
- Incorrect accounting that leaks value slowly

## Low / Info

- Events missing or wrong
- Config validation gaps with no direct value path
- Gas or code-quality notes

## Discount factors

Knock severity down when:

- the attacker must hold a privileged role
- the attack needs a specific market state (extreme skew, empty insurance fund)
- the loss is bounded by an existing cap
- a public report or known-issue entry already covers the mechanism

## Notes

- The final severity is the human's call. The model proposes a level and the reasoning behind it; it does not decide.
- A finding with no PoC and no quantified impact is not High, whatever the class.
- "Attacker can manipulate X" alone is Medium at best. "Attacker profits N tokens for a cost of M" is the version that holds.
