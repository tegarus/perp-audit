# Bug classes

Ordered by how often they pay out. Spend the session on one class at a time.

## 1. Price feeds

- Spot pool used for a value that should be derivative
- Missing `updatedAt` / `answeredInRound` check on a Chainlink-shaped feed
- Fallback oracle with wider tolerance than the primary's staleness bound
- TWAP window short enough to walk in one tx or a two-block sandwich
- `latestRoundData` tuple decoded in the wrong order
- Pausable feed treated as live (last price persists while paused)

## 2. Funding

- Accumulator not updated on position change, so a fresh position pays funding for a period it wasn't open
- Funding rate sign derived from total OI without netting long vs short
- No cap when one side dominates, so funding exceeds the collateral and drains it
- Negative funding applied to the wrong side
- Same-block accrual applied twice (missing timestamp guard)

## 3. Liquidation

- Health factor ignores one collateral type (`isolated`/`cross` flag read as zero)
- Liquidation price from mark price only — push mark, liquidate a healthy position, take the bonus
- Rounding lets a position be liquidated at `health == 1 + epsilon`
- Liquidation reward plus fee can exceed available collateral, so the pool pays the difference
- Liquidation of a position with 0 size reverts and blocks the path

## 4. PnL and accounting

- Profit cap computed against stale `entryPrice`
- Trader takes profit, is not closed, then takes profit again on the same price move
- Funding double counted into realized PnL
- Loss debited from pool twice (once in `_updatePnl`, again in settlement)
- Socialized loss bypassable by front-running the settlement tx

## 5. LP shares / insurance

- First deposit leaves 1 wei, then donation inflates price and rounds the second depositor to zero
- `totalAssets()` includes unrealized PnL, so deposits price themselves on a manipulable number
- Insurance fund withdrawable by anyone, or routed to fees instead of covering deficits
- ADL triggered below the real deficit

## 6. Execution / settlement

- Slippage bound applied to the mark but not the fill price
- Fill settled against a quote from a prior block
- Keeper cancelled and re-created in front of a taker for the same fill
- Partial fill leaves the order reserved but the collateral released, or the reverse
- `maxPriceAge` enforced on creation, not on settlement

## 7. OI / skew limits

- Limit checked on the taker's own size, not the resulting total
- Limit bypassed by opening opposite-side positions in the same tx
- Position closed past zero into the opposite direction without re-checking

## 8. Cross-margin / collateral

- New collateral added at a stale price raises health and unlocks withdrawal
- Correlated assets (LST ↔ underlying) priced independently of each other
- Isolated positions sharing a margin bucket
- Withdrawal allowed while an order is pending and its collateral is counted twice

## 9. Access and upgrade

- Settler / keeper / `setOracle` without the modifier the docs imply
- Proxy admin path to swap an oracle to a contract that lies
- Role revocation doesn't clear stored config

## Cheap triage filter

Before writing a PoC, answer in one line each:

1. Who triggers it? (anyone / keeper / owner)
2. What is the reachable value? (token amount)
3. What does the attack cost to run? (capital, gas, position the attacker has to hold)
4. Which invariant breaks?

If any answer is "don't know", the finding is still a hypothesis.
