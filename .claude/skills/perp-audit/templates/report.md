# <Title>

## Severity: <proposed>

<!-- Suggested by the model. The final level is the triager's call. -->

## Location

`src/X.sol:123`

## Summary

<!-- Two sentences. What the code does wrong and what the reader should expect to see in the PoC. -->

## Root cause

<!-- One paragraph. The mechanism, not the symptom. -->

## Impact

<!-- Token amounts. Show the arithmetic. -->

## PoC

Path: `test/poc/<BugClass>_<id>.t.sol`

```
forge test --match-test test_exploit_<name> -vvv
```

## Steps

1.
2.

## Mitigation

<!-- Concrete: the check to add, the variable to move, the bound to enforce. -->

## Notes

- Known issue? no
- Needs a special state? <market condition, role, capital>
- Duplicate of a public report? no
