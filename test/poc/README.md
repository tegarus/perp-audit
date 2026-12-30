# PoCs

One file per finding, named `<BugClass>_<id>.t.sol`, test named `test_exploit_<short>`. Start from `.claude/skills/bounty-audit/templates/PoC.t.sol`.

Solidity track only — web targets have no PoC file, their evidence is the captured request.

Each one pins a fork block in the `@dev` comment and asserts a financial effect.
