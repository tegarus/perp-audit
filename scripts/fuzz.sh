#!/usr/bin/env bash
# Working copy of .claude/skills/perp-audit/scripts/fuzz.sh — the skill copy is canonical.
# Invariant fuzzing. Handler and invariant tests must exist in test/invariant/ first.
#   ./scripts/fuzz.sh [runs] [depth]
set -euo pipefail

RUNS="${1:-512}"
DEPTH="${2:-64}"

export FOUNDRY_INVARIANT_RUNS="$RUNS"
export FOUNDRY_INVARIANT_DEPTH="$DEPTH"

forge test \
  --match-path 'test/invariant/*' \
  --invariant \
  -vv

echo
echo "runs=$RUNS depth=$DEPTH — a failing sequence is a candidate, not a finding."
echo "Replay the shrunk sequence as a unit test in test/poc/ before writing anything up."
