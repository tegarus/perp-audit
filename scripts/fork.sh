#!/usr/bin/env bash
# Working copy of .claude/skills/perp-audit/scripts/fork.sh — the skill copy is canonical.
# Run the suite against a fork pinned at a block. Never touches mainnet.
#   ./scripts/fork.sh <RPC_URL> <BLOCK>
set -euo pipefail

RPC="${1:-${RPC_URL:-}}"
BLOCK="${2:-${BLOCK:-}}"

[ -z "$RPC" ] && { echo "usage: fork.sh <RPC> <block>" >&2; exit 1; }
[ -z "$BLOCK" ] && { echo "missing block number" >&2; exit 1; }

echo "fork: block $BLOCK"
export RPC_URL="$RPC"
export FORK_BLOCK="$BLOCK"

forge test \
  --fork-url "$RPC" \
  --fork-block-number "$BLOCK" \
  --match-path 'test/poc/*' \
  -vvv
