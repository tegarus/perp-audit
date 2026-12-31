# Economic invariants

These hold on a correct perp implementation and break on most real bugs. Derive the concrete form from the target's code before writing the test — the general statements below are the shape, not the formula.

## Solvency

- `vaultBalance >= sum(realizedPnlOwed) + sum(pendingWithdrawals)` at all times after settlement
- Free collateral accounting never exceeds actual collateral held
- Debt is only created by a position, never by a price update alone

**How it breaks:** truncated loss allocation, rounding in favour of the trader, PnL applied twice on the same position.

## Value conservation

- Sum of collateral in = sum of collateral out + fees + insurance + LP
- A transfer between pool and trader never creates value
- No path lets a user withdraw more than their equity in the same block

## Mark / index

- `markPrice` stays within the allowed deviation band of the index price
- Index feed cannot be replaced by a spot source that is cheap to push
- `lastUpdated` staleness bound is enforced on every path that reads price

**How it breaks:** missing staleness check, spot-vs-derivative mixup, TWAP window shorter than the manipulation cost.

## Funding

- Funding sign follows OI imbalance
- `sum(fundingPaidByLongs) == sum(fundingPaidByShorts)` per tick, or the residual lands in the insurance fund with a cap
- Funding accrual is idempotent per tick — a second call in the same block accrues zero

**How it breaks:** unsigned accumulation, missing `lastFundingTime` update, division truncation accumulating in the payers' favour.

## Liquidation

- A position with `accountHealth >= 1` is not liquidatable
- Liquidator reward <= configured max with bonus and fee combined
- Liquidation leaves the pool solvent, or routes the deficit to ADL / insurance
- Partial liquidation cannot be looped into a full one for free

**How it breaks:** liquidation price computed with a stale or manipulable price, health factor missing a collateral leg, reward > remaining equity.

## Shares / LP

- Share price does not drop after a deposit-only sequence
- First depositor can't inflate `assets` per share to round the next depositor to zero
- Donation to the vault without a deposit doesn't shift claim ratios

## Execution

- Filled price stays inside the user's slippage bound
- Price impact is charged to the taker, not eaten by LPs
- Order size is clipped by `maxOpenInterest` and skew on the taker's side

## Naming

When you write an invariant test, name it after the property, not the mechanism: `invariant_collateralCoversDebt`, `invariant_markWithinIndexBand`. A test name that restates the code is useless in the triage report.
