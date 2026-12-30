# Invariant tests

Handlers and invariant tests for the target currently in `src/`. Derive the properties from `notes/invariants.md` — only ones already asserted against a real getter belong here.

```
./scripts/fuzz.sh 512 64
```

A shrunk failing sequence is a candidate; replay it as a unit test in `test/poc/` before writing it up.
