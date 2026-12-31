# Recon

Write this before reading any math in the target. Mark the time you finished it; a recon file that grows during the audit is fine, one that starts after the hunt is not.

## Contracts

| Contract | Purpose | External entry points | Value it moves |
| --- | --- | --- | --- |
|  |  |  |  |

## Price sources

| Consumer | Call | Source | Staleness check | Deviation bound |
| --- | --- | --- | --- | --- |
|  |  |  |  |  |

## Path

```
create order → reserve collateral → fill → position → funding tick → liquidation → settlement
```

Trace the actual call chain per stage and note every external call and state write on the way.

## Roles

- Owner / admin:
- Keeper / settler:
- Anyone:

## Notes

